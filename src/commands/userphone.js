import { ChannelModel } from '../schemas/channels.js';

export const data = {
    name: 'call', 
    description: 'Call a stranger!'
}
 
export async function run({interaction, client, handler}){
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const channelId = interaction.channel.id;   
    const callerChannel = await client.channels.fetch(channelId);
    const callerUser = await client.users.fetch(userId);
    const callerUsername = callerUser.username;    

    let caller = await ChannelModel.findOneAndUpdate(
        { userId, guildId, callChannelId: channelId },
        { isInCall: false },
        { upsert: true, new: true } // upsert creates if not exists, new returns updated doc
    );
    
    await interaction.channel.send('Finding you someone...');
    let found = false;
    let receptor = null;

    const timeout = setTimeout(async () => {
        if(!found) {
            await ChannelModel.deleteOne({ userId });
            await interaction.channel.send('No one found.')
        }
    }, 10_000);  

    const [match] = await ChannelModel.aggregate([
        { $match: { isInCall: false, userId: { $ne: userId }}},
        { $sample: { size: 1} }
    ]);

    if(match) {
        found = true;
        clearTimeout(timeout);
        receptor = match;

        await ChannelModel.updateOne({userId}, { isInCall: true});
        await ChannelModel.updateOne({ userId: receptor.userId }, { isInCall: true });

        const receptorChannel = await client.channels.fetch(receptor.callChannelId);
        const receptorUser = await client.users.fetch(receptor.userId);
        const receptorUsername = receptorUser.username;

        await callerChannel.send('Found someone for you!');
        await receptorChannel.send('Found someone for you!');

        const endCall = async () => {
            const ids = [userId];
            if (receptor?.userId) ids.push(receptor.userId);
            await ChannelModel.deleteMany({ userId: { $in: ids } });
            callerCollector.stop();
            receptorCollector?.stop();
        };    

        const callerFilter = (msg) => !msg.author.bot
        const callerCollector = callerChannel.createMessageCollector({ filter: callerFilter });

        callerCollector.on("collect", async (message) => {
            try {
                if (message.content.toLowerCase() === "hangup") {
                    await receptorChannel.send('The other end hung up the call.');
                    await callerChannel.send('Hung up the call.');
                    await endCall();
                    return;
                }
                await receptorChannel.send(`**${message.author.username}:** ${message.content}`);
            } catch (error) {
                console.log(error);
            }
        })

        const receptorFilter = (m) => !m.author.bot
        const receptorCollector = receptorChannel.createMessageCollector({ filter: receptorFilter })
    
        receptorCollector.on("collect", async (message) => {
            try {
                if (message.content.toLowerCase() === "hangup") {
                    await callerChannel.send('The other end hung up the call.');
                    await receptorChannel.send('Hung up the call.');
                    await endCall();
                    return;
                }
    
                await callerChannel.send(`**${message.author.username}:** ${message.content}`);
            } catch(error) {
                console.log(error);
            }
        })
    }
}
 
export const options = {
    deleted: false
}