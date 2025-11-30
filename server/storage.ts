import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, sql, and, desc } from "drizzle-orm";
import * as schema from "@shared/schema";
import type { 
  User, 
  InsertUser, 
  Place, 
  InsertPlace, 
  Story, 
  InsertStory,
  Follower,
  InsertFollower
} from "@shared/schema";

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("DATABASE_URL must be set");
}

const client = neon(dbUrl);
export const db = drizzle(client, { schema });

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  searchUsers(query: string): Promise<User[]>;
  
  // Places
  getAllPlaces(): Promise<Place[]>;
  getPlacesByCity(city: string): Promise<Place[]>;
  getPlace(id: string): Promise<Place | undefined>;
  createPlace(place: InsertPlace): Promise<Place>;
  
  // Stories
  getAllStories(): Promise<(Story & { user: User })[]>;
  getStoriesByUser(userId: string): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  likeStory(storyId: string): Promise<void>;
  
  // Followers
  followUser(followerId: string, followingId: string): Promise<Follower>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async searchUsers(query: string): Promise<User[]> {
    return db.select()
      .from(schema.users)
      .where(
        sql`${schema.users.username} ILIKE ${`%${query}%`} OR ${schema.users.fullName} ILIKE ${`%${query}%`}`
      );
  }

  // Places
  async getAllPlaces(): Promise<Place[]> {
    return db.select().from(schema.places);
  }

  async getPlacesByCity(city: string): Promise<Place[]> {
    return db.select().from(schema.places).where(eq(schema.places.city, city));
  }

  async getPlace(id: string): Promise<Place | undefined> {
    const [place] = await db.select().from(schema.places).where(eq(schema.places.id, id));
    return place;
  }

  async createPlace(insertPlace: InsertPlace): Promise<Place> {
    const [place] = await db.insert(schema.places).values(insertPlace).returning();
    return place;
  }

  // Stories
  async getAllStories(): Promise<(Story & { user: User })[]> {
    const results = await db
      .select()
      .from(schema.stories)
      .leftJoin(schema.users, eq(schema.stories.userId, schema.users.id))
      .orderBy(desc(schema.stories.createdAt));

    return results.map(row => ({
      ...row.stories,
      user: row.users!
    }));
  }

  async getStoriesByUser(userId: string): Promise<Story[]> {
    return db.select()
      .from(schema.stories)
      .where(eq(schema.stories.userId, userId))
      .orderBy(desc(schema.stories.createdAt));
  }

  async createStory(insertStory: InsertStory): Promise<Story> {
    const [story] = await db.insert(schema.stories).values(insertStory).returning();
    return story;
  }

  async likeStory(storyId: string): Promise<void> {
    await db.update(schema.stories)
      .set({ likes: sql`${schema.stories.likes} + 1` })
      .where(eq(schema.stories.id, storyId));
  }

  // Followers
  async followUser(followerId: string, followingId: string): Promise<Follower> {
    const [follower] = await db.insert(schema.followers)
      .values({ followerId, followingId })
      .returning();
    return follower;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db.delete(schema.followers)
      .where(
        and(
          eq(schema.followers.followerId, followerId),
          eq(schema.followers.followingId, followingId)
        )
      );
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db.select()
      .from(schema.followers)
      .where(
        and(
          eq(schema.followers.followerId, followerId),
          eq(schema.followers.followingId, followingId)
        )
      );
    return !!result;
  }

  async getFollowers(userId: string): Promise<User[]> {
    const results = await db
      .select()
      .from(schema.followers)
      .leftJoin(schema.users, eq(schema.followers.followerId, schema.users.id))
      .where(eq(schema.followers.followingId, userId));
    
    return results.map(row => row.users!);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const results = await db
      .select()
      .from(schema.followers)
      .leftJoin(schema.users, eq(schema.followers.followingId, schema.users.id))
      .where(eq(schema.followers.followerId, userId));
    
    return results.map(row => row.users!);
  }
}

export const storage = new DatabaseStorage();
