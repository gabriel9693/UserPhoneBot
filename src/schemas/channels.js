import { Schema, mongoose } from 'mongoose';

const channelSchema = new Schema({
    guildId: {
        type: String, 
        required: true
    }, 
    userId: {
        type: String, 
        required: true,
    }, 
    callChannelId: {
        type: String, 
        required: true
    },
    isInCall: {
        type: Boolean
    }
});

channelSchema.index({userId: 1, guildId: 1, callChannelId: 1}, { unique: true });

export const ChannelModel = mongoose.model('ChannelModel', channelSchema);