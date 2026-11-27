"use client";
import {Snippet,SnippetHeader,SnippetTabsList,SnippetTabsTrigger,SnippetTabsContent,SnippetCopyButton} from "./component";
export default function Demo(){return (<Snippet defaultValue="npm" className="w-64"><SnippetHeader><SnippetTabsList><SnippetTabsTrigger value="npm">npm</SnippetTabsTrigger><SnippetTabsTrigger value="pnpm">pnpm</SnippetTabsTrigger></SnippetTabsList><SnippetCopyButton value="npm i kibo-ui"/></SnippetHeader><SnippetTabsContent value="npm">npm i kibo-ui</SnippetTabsContent><SnippetTabsContent value="pnpm">pnpm add kibo-ui</SnippetTabsContent></Snippet>);}
