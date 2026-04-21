export {
  ObjectStorageService,
  ObjectNotFoundError,
  objectStorageClient,
} from "./objectStorage";

export type { ObjectAclPolicy } from "./objectAcl";
export { getObjectAclPolicy, setObjectAclPolicy } from "./objectAcl";
export { registerObjectStorageRoutes } from "./routes";
