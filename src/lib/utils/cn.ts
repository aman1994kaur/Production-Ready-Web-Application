/**
 * `cn` = "class names". Joins CSS class names and skips empty/false ones, e.g.
 *   cn('btn', isActive && 'btn-active', undefined)  →  'btn btn-active'   (when isActive is true)
 *   cn('btn', isActive && 'btn-active')             →  'btn'              (when isActive is false)
 */
import clsx, { type ClassValue } from 'clsx';

export function cn(...classes: ClassValue[]): string {
  return clsx(classes);
}
