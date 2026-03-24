import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BlogPost {
    title: string;
    content: string;
    thumbnail: string;
    isPublished: boolean;
    createdAt: bigint;
    tags: Array<string>;
    author: string;
    category: string;
}
export type StudyMaterialId = bigint;
export type BlogPostId = bigint;
export interface ContactSubmission {
    subject: string;
    name: string;
    createdAt: bigint;
    email: string;
    message: string;
}
export interface QuizQuestion {
    question: string;
    correctIndex: bigint;
    explanation: string;
    category: string;
    options: Array<string>;
}
export interface StudyMaterial {
    title: string;
    createdAt: bigint;
    description: string;
    isFree: boolean;
    category: string;
    fileUrl: string;
}
export interface NewsletterSubscriber {
    createdAt: bigint;
    email: string;
}
export type QuizQuestionId = bigint;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBlogPost(title: string, category: string, tags: Array<string>, content: string, thumbnail: string, author: string): Promise<void>;
    addQuizQuestion(category: string, question: string, options: Array<string>, correctIndex: bigint, explanation: string): Promise<void>;
    addStudyMaterial(title: string, category: string, description: string, fileUrl: string, isFree: boolean): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteBlogPost(id: BlogPostId): Promise<void>;
    deleteQuizQuestion(id: QuizQuestionId): Promise<void>;
    deleteStudyMaterial(id: StudyMaterialId): Promise<void>;
    getBlogPost(id: BlogPostId): Promise<BlogPost>;
    getBlogPosts(): Promise<Array<BlogPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContactSubmissions(): Promise<Array<ContactSubmission>>;
    getNewsletterSubscribers(): Promise<Array<NewsletterSubscriber>>;
    getQuizQuestions(category: string): Promise<Array<QuizQuestion>>;
    getStudyMaterials(category: string | null): Promise<Array<StudyMaterial>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedData(): Promise<void>;
    submitContact(name: string, email: string, subject: string, message: string): Promise<void>;
    subscribeNewsletter(email: string): Promise<void>;
    updateBlogPost(id: BlogPostId, title: string, category: string, tags: Array<string>, content: string, thumbnail: string, isPublished: boolean): Promise<void>;
    updateQuizQuestion(id: QuizQuestionId, category: string, question: string, options: Array<string>, correctIndex: bigint, explanation: string): Promise<void>;
    updateStudyMaterial(id: StudyMaterialId, title: string, category: string, description: string, fileUrl: string, isFree: boolean): Promise<void>;
}
