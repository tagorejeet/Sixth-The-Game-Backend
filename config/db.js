import { IamAuthenticator } from '@ibm-cloud/cloudant/auth/index.js';
import { CloudantV1 } from '@ibm-cloud/cloudant';
import dotenv from 'dotenv';

dotenv.config();

let client;
try {
    const authenticator = new IamAuthenticator({
        apikey: process.env.CLOUDANT_APIKEY
    });

    client = new CloudantV1({
        authenticator: authenticator
    });

    client.setServiceUrl(process.env.CLOUDANT_URL);
    console.log("Cloudant client initialized successfully.");
} catch (error) {
    console.error("Failed to initialize Cloudant client:", error);
    process.exit(1);
}

// Function to ensure databases exist
export const ensureDbsExist = async () => {
    try {
        const dbs = ['users', 'words'];
        for (const dbName of dbs) {
            try {
                await client.getDatabaseInformation({ db: dbName });
                console.log(`Database '${dbName}' already exists.`);
            } catch (error) {
                if (error.status === 404) {
                    await client.putDatabase({ db: dbName });
                    console.log(`Database '${dbName}' created.`);
                } else {
                    throw error;
                }
            }
        }
    } catch (error) {
        console.error('Error ensuring databases exist:', error);
    }
};


export default client;
