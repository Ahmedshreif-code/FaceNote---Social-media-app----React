export interface Comments {
  _id: string;
  content: string;
  createdAt?: string;
  commentCreator: {
    _id: string;
    name: string;
    username: string;
    photo: string;
  }
}