import { Schema, mongoose } from 'mongoose';

const countingSchema = new Schema({
    guildId: {
        type: String, 
        required: true
    }, 
    channelId: {
        type: String,
    },
    count: {
        type: Number,
        default: 0
    }, 
    lastUserId: {
        type: String
    }
});

countingSchema.index({ guildId: 1 }, { unique: true });

export const countingModel = mongoose.model('countingModel', countingSchema);