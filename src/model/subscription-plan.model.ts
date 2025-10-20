import mongoose from 'mongoose';
// import bcrypt from 'bcrypt';
// import config from 'config';
import { UserDocument } from "./user.model";

export interface SubscriptionPlanDocument extends mongoose.Document {
    createdBy?: UserDocument['_id'];
    name: string;
    description: string;
    thresholds: {
        users: number;
        items: number;
        transactionsPerMonth: number;
    }
    features: string[]
    featuresDisplay: string[]
    cta: string
    price: number
    active: boolean
    createdAt?: Date;
    updatedAt?: Date;
}

const SubscriptionPlanSchema = new mongoose.Schema(
    {
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        name: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        thresholds: {
            users: {
                type: Number,
                required: true
            },
            items: {
                type: Number,
                required: true
            },
            transactionsPerMonth: {
                type: Number,
                required: true
            },
            locations: {
                type: Number,
                required: true
            }
        },
        features: [
            {
                type: String
            }
        ],
        featuresDisplay: [
            {
                type: String
            }
        ],
        cta: {type: String, required: true},
        price: {
            type: Number,
            required: true
        },
        active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const SubscriptionPlan = mongoose.model<SubscriptionPlanDocument>('SubscriptionPlan', SubscriptionPlanSchema);

export default SubscriptionPlan;