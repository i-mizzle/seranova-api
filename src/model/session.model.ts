import mongoose from 'mongoose';
// import bcrypt from 'bcrypt';
// import config from 'config';
import { UserDocument } from "./user.model";
import { StoreDocument } from './store.model';

export interface SessionDocument extends mongoose.Document {
    user: UserDocument['_id'];
    store: StoreDocument['_id']
    valid: boolean;
    userAgent: string;
    createdAt: Date;
    updatedAt: Date;
}

const SessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User'
        },
        valid: {
            type: Boolean,
            default: true
        },
        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store'
        },
        userAgent: {
            type: String
        }
    },
    { timestamps: true }
);

const Session = mongoose.model<SessionDocument>('Session', SessionSchema);

export default Session;