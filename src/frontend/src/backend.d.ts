import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface CommunityPost {
    id: string;
    text: string;
    authorName: string;
    author: Principal;
    timestamp: Time;
    blobId?: ExternalBlob;
    comments: Array<PostComment>;
    likers: Array<Principal>;
}
export type Time = bigint;
export interface FileMetaData {
    owner: Principal;
    fileName: string;
    fileType: string;
    blobId: ExternalBlob;
    uploadDate: string;
}
export interface PostComment {
    id: string;
    text: string;
    authorName: string;
    timestamp: Time;
    authorPrincipal: Principal;
}
export interface DashboardSummary {
    userFilesCount: bigint;
    recentPosts: Array<CommunityPost>;
}
export interface UserProfile {
    subjects: Array<string>;
    name: string;
    filesCount: bigint;
    course: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: string, commentId: string, authorName: string, text: string): Promise<void>;
    addFileMetaData(id: ExternalBlob, fileName: string, fileType: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(text: string, blobId: ExternalBlob | null, postId: string): Promise<void>;
    deleteFileMetaData(blobId: ExternalBlob): Promise<void>;
    getAllPosts(): Promise<Array<CommunityPost>>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardSummary(): Promise<DashboardSummary>;
    getFiles(): Promise<Array<FileMetaData>>;
    getFilesSorted(): Promise<Array<FileMetaData>>;
    getOwnProfile(): Promise<UserProfile>;
    getPost(postId: string): Promise<CommunityPost | null>;
    isCallerAdmin(): Promise<boolean>;
    toggleLike(postId: string): Promise<void>;
    updateProfile(profile: UserProfile): Promise<void>;
}
