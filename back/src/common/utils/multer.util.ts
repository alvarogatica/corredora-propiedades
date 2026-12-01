import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';

const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const createMulterImageOptions = (
  folder: 'avatars' | 'properties',
  maxSizeMb = 5,
) => ({
  storage: diskStorage({
    destination: join(process.cwd(), 'uploads', folder),
    filename: (_req, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();
      const uniqueName = `${randomUUID()}${extension}`;
      callback(null, uniqueName);
    },
  }),
  limits: {
    fileSize: maxSizeMb * 1024 * 1024,
  },
  fileFilter: (_req: any, file: Express.Multer.File, callback: any) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return callback(
        new BadRequestException(
          'Formato de imagen no válido. Solo se permiten archivos JPG, PNG o WEBP.',
        ),
        false,
      );
    }
    callback(null, true);
  },
});
