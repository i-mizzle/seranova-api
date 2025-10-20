import mongoose from 'mongoose';
import { StoreDocument } from './store.model';
import { ItemDocument } from './item.model';

export interface ReviewDocument extends mongoose.Document {
    rating: number; // out of 5
    item: ItemDocument['_id'];
    store: StoreDocument["_id"];
    verifiedBuyer: boolean;
    clientId: string;
    review: string;
    source: string;
    published: boolean;
    deleted: Boolean;
    createdBy?: {
        name: string
        email: string
    }
    createdAt?: Date;
    updatedAt?: Date;
}

const ReviewSchema = new mongoose.Schema(
    {
        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store'
        },
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Item'
        },
        verifiedBuyer: {
            type: Boolean, // the review is from a verified sale if a clientId is present
        },
        clientId: {
            type: String
        },
        rating: {
            type: Number,
            required: true
        },
        review: {
            type: String,
            required: true
        },
        source: {
            type: String,
            enum: ['store-front', 'public-price-card'],
            required: true
        },
        published: {
            type: Boolean,
            default: false
        },
        deleted: {
            type: Boolean,
            default: false
        },
        createdBy: {
            name: {
                type: String
            },
            email: {
                type: String
            }
        }
    },
    { timestamps: true }
);

const Review = mongoose.model<ReviewDocument>('Review', ReviewSchema);

export default Review;