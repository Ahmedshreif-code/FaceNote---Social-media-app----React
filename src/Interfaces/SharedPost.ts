import type { PostUser } from "./PostUser";

export interface SharedPost {
  _id: string;
  body: string;
  image?: string;
  privacy: "public" | "private";
  user: PostUser;
}
