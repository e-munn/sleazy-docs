"use client";
import {useEffect} from 'react';
import {synchronize} from '@/sleazy/sync';
import {storage} from '@/sleazy/storage';
import {SLEAZY,INKLING,HATCH} from '@/sleazy/sites';
import {safeReturnTo} from '@/lib/backend/validation';
export default function Resume() {
  useEffect(()=>{void synchronize().finally(()=>{
    const target=safeReturnTo(storage.getItem('sleazy-last-page'),SLEAZY,[SLEAZY,INKLING,HATCH]);
    location.replace(new URL(target).pathname==='/resume'?SLEAZY+'/':target);
  });},[]);
  return <main className="sleazy-account"><p>Returning to your last gallery…</p><a href={SLEAZY+'/'}>Browse components</a></main>;
}
