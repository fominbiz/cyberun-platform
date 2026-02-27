// src/editorjs-modules.d.ts

declare module '@editorjs/embed' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
  
  class Embed implements BlockTool {
    constructor(config: BlockToolConstructorOptions);
    
    render(): HTMLElement;
    
    save(blockContent: HTMLElement): any;
    
    validate(savedData: any): boolean;
    
    static get toolbox(): { title: string, icon: string };
  }

  export default Embed;
}

declare module '@editorjs/table' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Table implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Table;
}

declare module '@editorjs/warning' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Warning implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Warning;
}

declare module '@editorjs/code' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Code implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Code;
}

declare module '@editorjs/link' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class LinkTool implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default LinkTool;
}

declare module '@editorjs/image' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Image implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Image;
}

declare module '@editorjs/raw' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Raw implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Raw;
}

declare module '@editorjs/quote' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Quote implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Quote;
}

declare module '@editorjs/marker' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Marker implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Marker;
}

declare module '@editorjs/checklist' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class CheckList implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default CheckList;
}

declare module '@editorjs/delimiter' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class Delimiter implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default Delimiter;
}

declare module '@editorjs/inline-code' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class InlineCode implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default InlineCode;
}

declare module '@editorjs/simple-image' {
  import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

  class SimpleImage implements BlockTool {
    constructor(config: BlockToolConstructorOptions);

    render(): HTMLElement;

    save(blockContent: HTMLElement): any;

    validate(savedData: any): boolean;

    static get toolbox(): { title: string, icon: string };
  }

  export default SimpleImage;
}
