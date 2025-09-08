import { countingModel } from '../../schemas/counting.js';

export default async function (message, client, handler) {
    let countingChannel = await countingModel.findOne({ guildId: message.guild.id });
    if(!countingChannel) return; 

    let cnt = countingChannel.count;

    const Channel = await message.client.channels.fetch(countingChannel.channelId);
    
    if (Channel.id !== message.channel.id || message.author.bot) return;
    
    try {
        if (countingChannel.lastUserId === message.author.id) {
            await Channel.send(`<@${message.author.id}> You cannot count twice in a row! Count reset to 0.`);
            countingChannel.count = 0;
            countingChannel.lastUserId = null;
            return await countingChannel.save();
        }

        if (Number(message.content) !== cnt + 1) {
            await Channel.send(`Wrong number! Count reset to 0. Start again from 1.`);
            countingChannel.count = 0;
            countingChannel.lastUserId = null;
            return await countingChannel.save();
        }

        await message.react('✅');
        countingChannel.count = cnt + 1;
        countingChannel.lastUserId = message.author.id;
        await countingChannel.save();
        
    } catch (error) {
        console.log(error);
    }

}