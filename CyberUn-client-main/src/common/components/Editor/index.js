// src/common/components/Editor.js

import React, { useEffect, useRef } from 'react';
import EditorJS from '@editorjs/editorjs';
import Embed from '@editorjs/embed';
import Table from '@editorjs/table';
import List from '@editorjs/list';
import Paragraph from '@editorjs/paragraph';
import Warning from '@editorjs/warning';
import Code from '@editorjs/code';
import LinkTool from '@editorjs/link';
import Image from '@editorjs/image';
import Raw from '@editorjs/raw';
import Header from '@editorjs/header';
import Quote from '@editorjs/quote';
import Marker from '@editorjs/marker';
import CheckList from '@editorjs/checklist';
import Delimiter from '@editorjs/delimiter';
import InlineCode from '@editorjs/inline-code';
import SimpleImage from '@editorjs/simple-image';
import './index.css';

const Editor = ({ data, handleSave }) => {
  const editorInstance = useRef(null);

  useEffect(() => {
    if (!editorInstance.current) {
      editorInstance.current = new EditorJS({
        holder: 'editorjs',
        data,
        autofocus: true,
        tools: {
          embed: Embed,
          table: Table,
          list: List,
          paragraph: Paragraph,
          warning: Warning,
          code: Code,
          linkTool: LinkTool,
          image: Image,
          raw: Raw,
          header: Header,
          quote: Quote,
          marker: Marker,
          checklist: CheckList,
          delimiter: Delimiter,
          inlineCode: InlineCode,
          simpleImage: SimpleImage,
        },
      });
    }

    return () => {
      if (editorInstance.current && typeof editorInstance.current.destroy === 'function') {
        editorInstance.current.destroy();
        editorInstance.current = null;
      }
    };
  }, [data]);

  const saveContent = async () => {
    const savedData = await editorInstance.current.save();
    handleSave(savedData);
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <button className="editor-button" onClick={saveContent}>Сохранить</button>
      </div>
      <div id="editorjs" className="editor-body"></div>
    </div>
  );
};

export default Editor;
