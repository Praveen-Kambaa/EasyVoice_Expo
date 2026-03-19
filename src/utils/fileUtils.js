
import { Directory, File, Paths } from 'expo-file-system';

export const createPermanentAudioDirectory = async () => {
    try {
        const audioDirectory = new Directory(Paths.document, 'Audio');
        
        // Create the directory if it doesn't exist
        if (!audioDirectory.exists) {
            await audioDirectory.create();
            console.log('📁 Created audio directory:', audioDirectory.uri);
        }
        
        return audioDirectory.uri;
    } catch (error) {
        console.error('❌ Error creating audio directory:', error);
        throw error;
    }
};

export const moveAudioToPermanentStorage = async (tempUri) => {
    try {
        if (!tempUri) {
            throw new Error('No temporary URI provided');
        }

        // Check if the temporary file exists
        const tempFile = new File(tempUri);
        if (!tempFile.exists) {
            throw new Error(`Temporary file does not exist: ${tempUri}`);
        }

        // Create permanent directory
        const audioDirectory = await createPermanentAudioDirectory();
        
        // Generate a unique filename with timestamp
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 15);
        const fileName = `recording-${timestamp}-${randomId}.m4a`;
        const permanentFile = new File(audioDirectory, fileName);

        console.log('🔄 Moving audio file:', {
            from: tempUri,
            to: permanentFile.uri
        });

        // Move the file to permanent storage
        await tempFile.move(permanentFile);

        // Verify the file was moved successfully
        if (!permanentFile.exists) {
            throw new Error('Failed to move file to permanent storage');
        }

        console.log('✅ Audio file moved to permanent storage:', permanentFile.uri);
        return permanentFile.uri;
    } catch (error) {
        console.error('❌ Error moving audio to permanent storage:', error);
        throw error;
    }
};

export const checkAudioFileExists = async (uri) => {
    try {
        if (!uri) return false;
        
        const file = new File(uri);
        return file.exists;
    } catch (error) {
        console.error('❌ Error checking file existence:', error);
        return false;
    }
};

export const deleteAudioFile = async (uri) => {
    try {
        if (!uri) return false;
        
        const file = new File(uri);
        if (file.exists) {
            await file.delete();
            console.log('🗑️ Audio file deleted:', uri);
            return true;
        }
        return false;
    } catch (error) {
        console.error('❌ Error deleting audio file:', error);
        return false;
    }
};

export const getAudioFileMetadata = async (uri) => {
    try {
        if (!uri) return null;
        
        const file = new File(uri);
        if (!file.exists) {
            return null;
        }

        return {
            uri: file.uri,
            size: file.size || 0,
            exists: file.exists,
            isDirectory: false,
            modificationTime: file.modificationTime || 0
        };
    } catch (error) {
        console.error('❌ Error getting audio file metadata:', error);
        return null;
    }
};
