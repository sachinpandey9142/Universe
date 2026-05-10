import { v2 as cloudinary } from 'cloudinary';
import { configureCloudinary } from '../config/cloudinary';

configureCloudinary();

export async function uploadBufferToCloudinary(buffer: Buffer, folder: string, resourceType: 'image' | 'video' = 'image') {
  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Upload failed'));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}
