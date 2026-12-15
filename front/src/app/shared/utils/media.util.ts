import { environment } from '../../../environments/environment';
import { PropertyImage } from '../../core/models';

export function resolveUploadUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${environment.uploadsUrl}${cleanPath}`;
}

export function getPropertyCoverUrl(images: PropertyImage[] | undefined | null): string | null {
  if (!images || images.length === 0) return null;
  const cover = images.find((img) => img.isCover) ?? images[0];
  return resolveUploadUrl(cover.url);
}
