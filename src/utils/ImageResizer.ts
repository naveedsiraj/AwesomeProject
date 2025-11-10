import ImageResizer from 'react-native-image-resizer';
import RNFS from 'react-native-fs';

/**
 * Compress image so that the final size ≤ 500 KB
 * @param imagePath  local image path (file://...)
 * @param maxSizeKB  maximum allowed size, default 500 KB
 */
export const compressImage = async (
    imagePath: string,
    maxSizeKB = 500
): Promise<string> => {
    try {
        let quality = 90;
        let resizedImage = await ImageResizer.createResizedImage(
            imagePath,
            800,
            800,
            'JPEG',
            quality,
        );

        let fileSizeKB = (await RNFS.stat(resizedImage.uri)).size / 1024;

        // 🔁 Keep reducing quality until ≤ maxSizeKB or minQuality hit
        while (fileSizeKB > maxSizeKB && quality > 30) {
            quality -= 10;
            resizedImage = await ImageResizer.createResizedImage(
                imagePath,
                800,
                800,
                'JPEG',
                quality,
            );
            fileSizeKB = (await RNFS.stat(resizedImage.uri)).size / 1024;
        }

        // ✅ Convert to Base64
        const base64Data = await RNFS.readFile(resizedImage.uri, 'base64');
        return `data:image/jpeg;base64,${base64Data}`;
    } catch (err) {
        console.error('Image compression failed:', err);
        throw err;
    }
};
