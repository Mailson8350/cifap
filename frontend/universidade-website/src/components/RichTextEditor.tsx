import React, { useState, useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { TINYMCE_API_KEY } from '../config/tinymce';

interface RichTextEditorProps {
  value?: string;
  initialValue?: string;
  onChange?: (content: string) => void;
  height?: number;
  className?: string;
}

// Editor visual para conteúdo rico
const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  initialValue = '',
  onChange,
  height = 500,
  className = '',
}) => {
  const editorRef = useRef<any>(null);
  const [currentContent, setCurrentContent] = useState<string>(value ?? initialValue ?? '');

  useEffect(() => {
    if (typeof value === 'string') {
      setCurrentContent(value);
      if (editorRef.current && editorRef.current.getContent() !== value) {
        editorRef.current.setContent(value);
      }
    }
  }, [value]);

  const handleEditorChange = (content: string) => {
    setCurrentContent(content);
    if (onChange) {
      onChange(content);
    }
  };

  return (
    <div className={`rich-text-editor ${className}`.trim()}>
      <Editor
        apiKey={TINYMCE_API_KEY}
        onInit={(evt, editor) => {
          editorRef.current = editor;
          if (!value && initialValue) {
            editor.setContent(initialValue);
          }
        }}
        value={value ?? currentContent}
        initialValue={initialValue}
        init={{
          height,
          menubar: true,
          plugins: [
            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
            'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
          ],
          toolbar: 'undo redo | blocks | ' +
            'bold italic forecolor | alignleft aligncenter ' +
            'alignright alignjustify | bullist numlist outdent indent | ' +
            'removeformat | help',
          content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
          branding: false,
          promotion: false
        }}
        onEditorChange={handleEditorChange}
      />
    </div>
  );
};

export default RichTextEditor;
