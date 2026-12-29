'use client';
import { useTexts } from '@/components/Edit';
export default function ServiceHead() { const v = useTexts(); return <h2 style={{ margin: '12px 0 20px' }}>Every {v('site.day')}, <em className="g">{v('site.time')}</em></h2>; }
