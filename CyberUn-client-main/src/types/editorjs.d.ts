// src/types/editorjs.d.ts

export interface EditorData {
  time: number;
  blocks: Array<{
    id: string;
    type: string;
    data: any;
  }>;
  version: string;
}
