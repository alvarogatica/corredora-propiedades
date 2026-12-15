import { Pipe, PipeTransform } from '@angular/core';
import { resolveUploadUrl } from '../utils';

@Pipe({
  name: 'uploadUrl',
  standalone: true,
})
export class UploadUrlPipe implements PipeTransform {
  transform(path: string | null | undefined, fallback = ''): string {
    return resolveUploadUrl(path) ?? fallback;
  }
}
