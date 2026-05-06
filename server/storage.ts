import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, sql, and, desc, inArray, getTableColumns } from "drizzle-orm";
import * as schema from "@shared/schema";
import type { 
  User, InsertUser, UpsertUser,
  Place, InsertPlace, 
  Post, InsertPost,
  PostLike, InsertPostLike,
  Comment, InsertComment,
  SavedPlace, InsertSavedPlace,
  List, InsertList,
  ListItem, InsertListItem,
  Notification, InsertNotification,
  Follower, InsertFollower,
  Story, InsertStory,
  Review, InsertReview,
  PlacePhoto, InsertPlacePhoto,
} from "@shared/schema";

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("DATABASE_URL must be set");
}

const client = neon(dbUrl);
export const db = drizzle(client, { schema });

export type PlaceWithReviews = Place & {
  communityRating: number | null;
  reviewCount: number;
};

export interface IStorage {
  // Users
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  updateUserPoints(id: string, points: number): Promise<User | undefined>;
  searchUsers(query: string): Promise<User[]>;
  getSwipeStatus(userId: string): Promise<{ swipesRemaining: number; resetsAt: Date | null }>;
  useSwipe(userId: string): Promise<{ success: boolean; swipesRemaining: number; resetsAt: Date | null }>;
  
  // Places
  getAllPlaces(): Promise<Place[]>;
  getPlacesByCity(city: string): Promise<Place[]>;
  getAllPlacesWithReviews(): Promise<PlaceWithReviews[]>;
  getPlacesWithReviewsByCity(city: string): Promise<PlaceWithReviews[]>;
  getPlace(id: string): Promise<Place | undefined>;
  createPlace(place: InsertPlace): Promise<Place>;
  updatePlaceImage(id: string, imageUrl: string): Promise<void>;
  
  // Posts
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: string): Promise<(Post & { user: User; place?: Place | null }) | undefined>;
  getFeedPosts(userId: string): Promise<(Post & { user: User; place?: Place | null })[]>;
  getUserPosts(userId: string): Promise<(Post & { place?: Place | null })[]>;
  getRecentCheckIns(city?: string): Promise<(Post & { user: User; place?: Place | null })[]>;
  deletePost(id: string): Promise<void>;
  
  // Post Likes
  likePost(postId: string, userId: string): Promise<PostLike>;
  unlikePost(postId: string, userId: string): Promise<void>;
  isPostLiked(postId: string, userId: string): Promise<boolean>;
  getPostLikes(postId: string): Promise<User[]>;
  
  // Comments
  createComment(comment: InsertComment): Promise<Comment>;
  getPostComments(postId: string): Promise<(Comment & { user: User })[]>;
  deleteComment(id: string): Promise<void>;
  
  // Saved Places
  savePlace(userId: string, placeId: string): Promise<SavedPlace>;
  unsavePlace(userId: string, placeId: string): Promise<void>;
  isPlaceSaved(userId: string, placeId: string): Promise<boolean>;
  getSavedPlaces(userId: string): Promise<PlaceWithReviews[]>;
  
  // Lists
  createList(list: InsertList): Promise<List>;
  updateList(id: string, data: Partial<InsertList>): Promise<List | undefined>;
  deleteList(id: string): Promise<void>;
  getList(id: string): Promise<(List & { items: (ListItem & { place: Place })[] }) | undefined>;
  getUserLists(userId: string): Promise<List[]>;
  getUserPublicLists(userId: string): Promise<List[]>;
  addToList(listId: string, placeId: string, note?: string): Promise<ListItem>;
  removeFromList(listId: string, placeId: string): Promise<void>;
  
  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<(Notification & { actor?: User })[]>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
  
  // Followers
  followUser(followerId: string, followingId: string): Promise<Follower>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  getFollowerCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getPlaceReviews(placeId: string): Promise<(Review & { user: User })[]>;
  getPlaceAverageRating(placeId: string): Promise<number | null>;
  getUserReviewForPlace(userId: string, placeId: string): Promise<Review | undefined>;
  updateReview(reviewId: string, data: { rating: number; text?: string }): Promise<Review | undefined>;
  deleteReview(reviewId: string): Promise<void>;

  // Stories (legacy)
  getAllStories(): Promise<(Story & { user: User })[]>;
  getStoriesByUser(userId: string): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  likeStory(storyId: string): Promise<void>;

  // Place Photos (user-submitted)
  addPlacePhoto(photo: InsertPlacePhoto): Promise<PlacePhoto>;
  getPlaceCommunityPhotos(placeId: string): Promise<(PlacePhoto & { user: User })[]>;
  deletePlacePhoto(photoId: string, userId: string, placeId: string): Promise<boolean>;

  // Place Suggestions
  createPlaceSuggestion(suggestion: schema.InsertPlaceSuggestion): Promise<schema.PlaceSuggestion>;
}

export class DatabaseStorage implements IStorage {
  // Users (Replit Auth + extended profile)
  async getAllUsers(): Promise<User[]> {
    return db.select().from(schema.users);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(schema.users)
      .values(userData)
      .onConflictDoUpdate({
        target: schema.users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(schema.users).set({ ...data, updatedAt: new Date() }).where(eq(schema.users.id, id)).returning();
    return user;
  }

  async updateUserPoints(id: string, pointsToAdd: number): Promise<User | undefined> {
    const [user] = await db.update(schema.users)
      .set({ 
        points: sql`${schema.users.points} + ${pointsToAdd}`,
        updatedAt: new Date()
      })
      .where(eq(schema.users.id, id))
      .returning();
    return user;
  }

  async getSwipeStatus(userId: string): Promise<{ swipesRemaining: number; resetsAt: Date | null }> {
    const DAILY_SWIPE_LIMIT = 20;
    const user = await this.getUser(userId);
    if (!user) {
      return { swipesRemaining: 0, resetsAt: null };
    }

    const now = new Date();
    const resetAt = user.swipesResetAt ? new Date(user.swipesResetAt) : null;
    
    if (resetAt && now.getTime() - resetAt.getTime() >= 24 * 60 * 60 * 1000) {
      await db.update(schema.users)
        .set({ dailySwipesUsed: 0, swipesResetAt: now })
        .where(eq(schema.users.id, userId));
      return { swipesRemaining: DAILY_SWIPE_LIMIT, resetsAt: new Date(now.getTime() + 24 * 60 * 60 * 1000) };
    }

    const swipesUsed = user.dailySwipesUsed || 0;
    const swipesRemaining = Math.max(0, DAILY_SWIPE_LIMIT - swipesUsed);
    const resetsAt = resetAt ? new Date(resetAt.getTime() + 24 * 60 * 60 * 1000) : null;
    
    return { swipesRemaining, resetsAt };
  }

  async useSwipe(userId: string): Promise<{ success: boolean; swipesRemaining: number; resetsAt: Date | null }> {
    const DAILY_SWIPE_LIMIT = 20;
    const status = await this.getSwipeStatus(userId);
    
    if (status.swipesRemaining <= 0) {
      return { success: false, ...status };
    }

    const user = await this.getUser(userId);
    if (!user) {
      return { success: false, swipesRemaining: 0, resetsAt: null };
    }

    const now = new Date();
    const resetAt = user.swipesResetAt ? new Date(user.swipesResetAt) : now;
    
    if (!user.swipesResetAt || now.getTime() - resetAt.getTime() >= 24 * 60 * 60 * 1000) {
      await db.update(schema.users)
        .set({ dailySwipesUsed: 1, swipesResetAt: now })
        .where(eq(schema.users.id, userId));
      return { 
        success: true, 
        swipesRemaining: DAILY_SWIPE_LIMIT - 1, 
        resetsAt: new Date(now.getTime() + 24 * 60 * 60 * 1000) 
      };
    }

    await db.update(schema.users)
      .set({ dailySwipesUsed: (user.dailySwipesUsed || 0) + 1 })
      .where(eq(schema.users.id, userId));

    return { 
      success: true, 
      swipesRemaining: status.swipesRemaining - 1, 
      resetsAt: status.resetsAt 
    };
  }

  async searchUsers(query: string): Promise<User[]> {
    return db.select()
      .from(schema.users)
      .where(
        sql`${schema.users.username} ILIKE ${`%${query}%`} OR ${schema.users.firstName} ILIKE ${`%${query}%`} OR ${schema.users.lastName} ILIKE ${`%${query}%`}`
      );
  }

  // Places
  async getAllPlaces(): Promise<Place[]> {
    return db.select().from(schema.places);
  }

  async getPlacesByCity(city: string): Promise<Place[]> {
    return db.select().from(schema.places).where(eq(schema.places.city, city));
  }

  async getAllPlacesWithReviews(): Promise<PlaceWithReviews[]> {
    const rows = await db
      .select({
        ...getTableColumns(schema.places),
        communityRating: sql<number | null>`avg(${schema.reviews.rating})::float`,
        reviewCount: sql<number>`count(${schema.reviews.id})::int`,
      })
      .from(schema.places)
      .leftJoin(schema.reviews, eq(schema.places.id, schema.reviews.placeId))
      .groupBy(schema.places.id);
    return rows;
  }

  async getPlacesWithReviewsByCity(city: string): Promise<PlaceWithReviews[]> {
    const rows = await db
      .select({
        ...getTableColumns(schema.places),
        communityRating: sql<number | null>`avg(${schema.reviews.rating})::float`,
        reviewCount: sql<number>`count(${schema.reviews.id})::int`,
      })
      .from(schema.places)
      .leftJoin(schema.reviews, eq(schema.places.id, schema.reviews.placeId))
      .where(eq(schema.places.city, city))
      .groupBy(schema.places.id);
    return rows;
  }

  async getPlace(id: string): Promise<Place | undefined> {
    const [place] = await db.select().from(schema.places).where(eq(schema.places.id, id));
    return place;
  }

  async createPlace(insertPlace: InsertPlace): Promise<Place> {
    const [place] = await db.insert(schema.places).values(insertPlace).returning();
    return place;
  }

  async updatePlaceImage(id: string, imageUrl: string): Promise<void> {
    await db.update(schema.places).set({ image: imageUrl }).where(eq(schema.places.id, id));
  }

  // Posts
  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(schema.posts).values(insertPost).returning();
    return post;
  }

  async getPost(id: string): Promise<(Post & { user: User; place?: Place | null }) | undefined> {
    const results = await db
      .select()
      .from(schema.posts)
      .leftJoin(schema.users, eq(schema.posts.userId, schema.users.id))
      .leftJoin(schema.places, eq(schema.posts.placeId, schema.places.id))
      .where(eq(schema.posts.id, id));
    
    if (results.length === 0) return undefined;
    const row = results[0];
    return { ...row.posts, user: row.users!, place: row.places };
  }

  async getFeedPosts(userId: string): Promise<(Post & { user: User; place?: Place | null })[]> {
    const following = await db.select({ id: schema.followers.followingId })
      .from(schema.followers)
      .where(eq(schema.followers.followerId, userId));

    const followingIds = following.map(f => f.id);
    followingIds.push(userId);

    // When user follows nobody, show global feed so new users see content
    const useGlobalFeed = following.length === 0;

    if (useGlobalFeed) {
      const results = await db
        .select()
        .from(schema.posts)
        .leftJoin(schema.users, eq(schema.posts.userId, schema.users.id))
        .leftJoin(schema.places, eq(schema.posts.placeId, schema.places.id))
        .orderBy(desc(schema.posts.createdAt))
        .limit(50);
      return results.map(row => ({ ...row.posts, user: row.users!, place: row.places }));
    }

    const results = await db
      .select()
      .from(schema.posts)
      .leftJoin(schema.users, eq(schema.posts.userId, schema.users.id))
      .leftJoin(schema.places, eq(schema.posts.placeId, schema.places.id))
      .where(inArray(schema.posts.userId, followingIds))
      .orderBy(desc(schema.posts.createdAt))
      .limit(50);

    return results.map(row => ({ ...row.posts, user: row.users!, place: row.places }));
  }

  async getUserPosts(userId: string): Promise<(Post & { place?: Place | null })[]> {
    const results = await db
      .select()
      .from(schema.posts)
      .leftJoin(schema.places, eq(schema.posts.placeId, schema.places.id))
      .where(eq(schema.posts.userId, userId))
      .orderBy(desc(schema.posts.createdAt));
    
    return results.map(row => ({ ...row.posts, place: row.places }));
  }

  async getRecentCheckIns(city?: string): Promise<(Post & { user: User; place?: Place | null })[]> {
    let query = db
      .select()
      .from(schema.posts)
      .leftJoin(schema.users, eq(schema.posts.userId, schema.users.id))
      .leftJoin(schema.places, eq(schema.posts.placeId, schema.places.id));
    
    const results = city 
      ? await query.where(eq(schema.places.city, city)).orderBy(desc(schema.posts.createdAt)).limit(20)
      : await query.orderBy(desc(schema.posts.createdAt)).limit(20);
    
    return results.map(row => ({ ...row.posts, user: row.users!, place: row.places }));
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(schema.posts).where(eq(schema.posts.id, id));
  }

  // Post Likes
  async likePost(postId: string, userId: string): Promise<PostLike> {
    const [like] = await db.insert(schema.postLikes).values({ postId, userId }).returning();
    await db.update(schema.posts)
      .set({ likesCount: sql`${schema.posts.likesCount} + 1` })
      .where(eq(schema.posts.id, postId));
    return like;
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    await db.delete(schema.postLikes)
      .where(and(eq(schema.postLikes.postId, postId), eq(schema.postLikes.userId, userId)));
    await db.update(schema.posts)
      .set({ likesCount: sql`${schema.posts.likesCount} - 1` })
      .where(eq(schema.posts.id, postId));
  }

  async isPostLiked(postId: string, userId: string): Promise<boolean> {
    const [result] = await db.select()
      .from(schema.postLikes)
      .where(and(eq(schema.postLikes.postId, postId), eq(schema.postLikes.userId, userId)));
    return !!result;
  }

  async getPostLikes(postId: string): Promise<User[]> {
    const results = await db
      .select()
      .from(schema.postLikes)
      .leftJoin(schema.users, eq(schema.postLikes.userId, schema.users.id))
      .where(eq(schema.postLikes.postId, postId));
    return results.map(row => row.users!);
  }

  // Comments
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(schema.comments).values(insertComment).returning();
    await db.update(schema.posts)
      .set({ commentsCount: sql`${schema.posts.commentsCount} + 1` })
      .where(eq(schema.posts.id, insertComment.postId));
    return comment;
  }

  async getPostComments(postId: string): Promise<(Comment & { user: User })[]> {
    const results = await db
      .select()
      .from(schema.comments)
      .leftJoin(schema.users, eq(schema.comments.userId, schema.users.id))
      .where(eq(schema.comments.postId, postId))
      .orderBy(schema.comments.createdAt);
    return results.map(row => ({ ...row.comments, user: row.users! }));
  }

  async deleteComment(id: string): Promise<void> {
    const [comment] = await db.select().from(schema.comments).where(eq(schema.comments.id, id));
    if (comment) {
      await db.delete(schema.comments).where(eq(schema.comments.id, id));
      await db.update(schema.posts)
        .set({ commentsCount: sql`${schema.posts.commentsCount} - 1` })
        .where(eq(schema.posts.id, comment.postId));
    }
  }

  // Saved Places
  async savePlace(userId: string, placeId: string): Promise<SavedPlace> {
    const [saved] = await db.insert(schema.savedPlaces).values({ userId, placeId }).returning();
    return saved;
  }

  async unsavePlace(userId: string, placeId: string): Promise<void> {
    await db.delete(schema.savedPlaces)
      .where(and(eq(schema.savedPlaces.userId, userId), eq(schema.savedPlaces.placeId, placeId)));
  }

  async isPlaceSaved(userId: string, placeId: string): Promise<boolean> {
    const [result] = await db.select()
      .from(schema.savedPlaces)
      .where(and(eq(schema.savedPlaces.userId, userId), eq(schema.savedPlaces.placeId, placeId)));
    return !!result;
  }

  async getSavedPlaces(userId: string): Promise<PlaceWithReviews[]> {
    const results = await db
      .select({
        ...getTableColumns(schema.places),
        communityRating: sql<number | null>`avg(${schema.reviews.rating})::float`,
        reviewCount: sql<number>`count(${schema.reviews.id})::int`,
        savedAt: schema.savedPlaces.createdAt,
      })
      .from(schema.savedPlaces)
      .leftJoin(schema.places, eq(schema.savedPlaces.placeId, schema.places.id))
      .leftJoin(schema.reviews, eq(schema.places.id, schema.reviews.placeId))
      .where(eq(schema.savedPlaces.userId, userId))
      .groupBy(schema.places.id, schema.savedPlaces.createdAt)
      .orderBy(desc(schema.savedPlaces.createdAt));
    return results.map(({ savedAt: _savedAt, ...place }) => place as PlaceWithReviews);
  }

  // Lists
  async createList(insertList: InsertList): Promise<List> {
    const [list] = await db.insert(schema.lists).values(insertList).returning();
    return list;
  }

  async updateList(id: string, data: Partial<InsertList>): Promise<List | undefined> {
    const [list] = await db.update(schema.lists).set(data).where(eq(schema.lists.id, id)).returning();
    return list;
  }

  async deleteList(id: string): Promise<void> {
    await db.delete(schema.lists).where(eq(schema.lists.id, id));
  }

  async getList(id: string): Promise<(List & { items: (ListItem & { place: Place })[] }) | undefined> {
    const [list] = await db.select().from(schema.lists).where(eq(schema.lists.id, id));
    if (!list) return undefined;
    
    const items = await db
      .select()
      .from(schema.listItems)
      .leftJoin(schema.places, eq(schema.listItems.placeId, schema.places.id))
      .where(eq(schema.listItems.listId, id))
      .orderBy(desc(schema.listItems.createdAt));
    
    return { 
      ...list, 
      items: items.map(row => ({ ...row.list_items, place: row.places! }))
    };
  }

  async getUserLists(userId: string): Promise<List[]> {
    return db.select().from(schema.lists).where(eq(schema.lists.userId, userId)).orderBy(desc(schema.lists.createdAt));
  }

  async getUserPublicLists(userId: string): Promise<List[]> {
    return db.select().from(schema.lists)
      .where(and(eq(schema.lists.userId, userId), eq(schema.lists.isPublic, 1)))
      .orderBy(desc(schema.lists.createdAt));
  }

  async addToList(listId: string, placeId: string, note?: string): Promise<ListItem> {
    const [item] = await db.insert(schema.listItems).values({ listId, placeId, note }).returning();
    return item;
  }

  async removeFromList(listId: string, placeId: string): Promise<void> {
    await db.delete(schema.listItems)
      .where(and(eq(schema.listItems.listId, listId), eq(schema.listItems.placeId, placeId)));
  }

  // Notifications
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(schema.notifications).values(insertNotification).returning();
    return notification;
  }

  async getUserNotifications(userId: string): Promise<(Notification & { actor?: User })[]> {
    const results = await db
      .select()
      .from(schema.notifications)
      .leftJoin(schema.users, eq(schema.notifications.actorId, schema.users.id))
      .where(eq(schema.notifications.userId, userId))
      .orderBy(desc(schema.notifications.createdAt))
      .limit(50);
    return results.map(row => ({ ...row.notifications, actor: row.users || undefined }));
  }

  async markNotificationRead(id: string): Promise<void> {
    await db.update(schema.notifications).set({ isRead: 1 }).where(eq(schema.notifications.id, id));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(schema.notifications).set({ isRead: 1 }).where(eq(schema.notifications.userId, userId));
  }

  async getUnreadCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(schema.notifications)
      .where(and(eq(schema.notifications.userId, userId), eq(schema.notifications.isRead, 0)));
    return result[0]?.count || 0;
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

  async getFollowerCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(schema.followers)
      .where(eq(schema.followers.followingId, userId));
    return result[0]?.count || 0;
  }

  async getFollowingCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(schema.followers)
      .where(eq(schema.followers.followerId, userId));
    return result[0]?.count || 0;
  }

  // Reviews
  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(schema.reviews).values(insertReview).returning();
    return review;
  }

  async getPlaceReviews(placeId: string): Promise<(Review & { user: User })[]> {
    const results = await db
      .select()
      .from(schema.reviews)
      .leftJoin(schema.users, eq(schema.reviews.userId, schema.users.id))
      .where(eq(schema.reviews.placeId, placeId))
      .orderBy(desc(schema.reviews.createdAt));
    return results.map(row => ({ ...row.reviews, user: row.users! }));
  }

  async getPlaceAverageRating(placeId: string): Promise<number | null> {
    const result = await db
      .select({ avg: sql<number>`AVG(${schema.reviews.rating})` })
      .from(schema.reviews)
      .where(eq(schema.reviews.placeId, placeId));
    const avg = result[0]?.avg;
    return avg != null ? Math.round(avg * 10) / 10 : null;
  }

  async getUserReviewForPlace(userId: string, placeId: string): Promise<Review | undefined> {
    const [review] = await db
      .select()
      .from(schema.reviews)
      .where(and(eq(schema.reviews.userId, userId), eq(schema.reviews.placeId, placeId)));
    return review;
  }

  async updateReview(reviewId: string, data: { rating: number; text?: string }): Promise<Review | undefined> {
    const [review] = await db
      .update(schema.reviews)
      .set({ rating: data.rating, text: data.text ?? null })
      .where(eq(schema.reviews.id, reviewId))
      .returning();
    return review;
  }

  async deleteReview(reviewId: string): Promise<void> {
    await db.delete(schema.reviews).where(eq(schema.reviews.id, reviewId));
  }

  // Stories (legacy)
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

  async addPlacePhoto(photo: InsertPlacePhoto): Promise<PlacePhoto> {
    const [result] = await db.insert(schema.placePhotos).values(photo).returning();
    return result;
  }

  async getPlaceCommunityPhotos(placeId: string): Promise<(PlacePhoto & { user: User })[]> {
    const results = await db
      .select()
      .from(schema.placePhotos)
      .leftJoin(schema.users, eq(schema.placePhotos.userId, schema.users.id))
      .where(eq(schema.placePhotos.placeId, placeId))
      .orderBy(desc(schema.placePhotos.createdAt));

    return results.map(row => ({
      ...row.place_photos,
      user: row.users!,
    }));
  }

  async deletePlacePhoto(photoId: string, userId: string, placeId: string): Promise<boolean> {
    const result = await db
      .delete(schema.placePhotos)
      .where(and(
        eq(schema.placePhotos.id, photoId),
        eq(schema.placePhotos.userId, userId),
        eq(schema.placePhotos.placeId, placeId)
      ))
      .returning();
    return result.length > 0;
  }

  async createPlaceSuggestion(suggestion: schema.InsertPlaceSuggestion): Promise<schema.PlaceSuggestion> {
    const [created] = await db.insert(schema.placeSuggestions).values(suggestion).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
