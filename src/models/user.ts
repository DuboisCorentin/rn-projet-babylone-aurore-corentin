import { Timestamp } from "firebase/firestore";

export type AppUser = {
    userid: string;
    useremail: string; 
}

export type UserProfile = {
    firstname: string;
    lastname: string;
    createdAt: Timestamp;
}