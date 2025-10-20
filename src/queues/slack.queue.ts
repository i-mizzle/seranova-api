import Bull from 'bull';

// Initialize the queue with Redis
const slackQueue = new Bull('slackQueue', {
  redis: {
    host: '127.0.0.1',
    port: 6379,
  },
});

// Function to add a slack message job to the queue
export const sendSlackMessageJob = (messageData: { message: any }) => {
    slackQueue.add(messageData, {
        attempts: 5, // retry 3 times if job fails
        backoff: 10000, // wait 5 seconds before retrying
        removeOnComplete: 1000, // Keep the last 1000 completed jobs
        removeOnFail: 100, // Keep the last 100 failed jobs for review
    });
};

export default slackQueue;
