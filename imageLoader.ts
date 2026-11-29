'use client'

import type { ImageLoaderProps } from 'next/image'

export default function defaultImageLoader({ src, width, quality }: ImageLoaderProps) {
  if (src.startsWith('data:') || src.startsWith('blob:')) return src
  const separator = src.includes('?') ? '&' : '?'
  return `${src}${separator}w=${width}&q=${quality || 75}`
}