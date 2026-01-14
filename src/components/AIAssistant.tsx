import { useState, useRef, useCallback, useEffect } from "react";
import { MessageCircle, X, Send, GripHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Position {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "您好！我是AI助手，有什麼可以幫助您的嗎？",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  
  // 拖移和縮放狀態
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [size, setSize] = useState<Size>({ width: 380, height: 500 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string>("");
  
  const cardRef = useRef<HTMLDivElement>(null);
  const dragStartPos = useRef<Position>({ x: 0, y: 0 });
  const initialPos = useRef<Position>({ x: 0, y: 0 });
  const initialSize = useRef<Size>({ width: 380, height: 500 });

  // 初始化位置（右下角）
  useEffect(() => {
    if (isOpen && position.x === 0 && position.y === 0) {
      setPosition({
        x: window.innerWidth - size.width - 24,
        y: window.innerHeight - size.height - 24
      });
    }
  }, [isOpen]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.resize-handle')) return;
    
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    initialPos.current = { ...position };
  }, [position]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeDirection(direction);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    initialPos.current = { ...position };
    initialSize.current = { ...size };
  }, [position, size]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - dragStartPos.current.x;
        const deltaY = e.clientY - dragStartPos.current.y;
        
        let newX = initialPos.current.x + deltaX;
        let newY = initialPos.current.y + deltaY;
        
        // 邊界限制
        newX = Math.max(0, Math.min(newX, window.innerWidth - size.width));
        newY = Math.max(0, Math.min(newY, window.innerHeight - size.height));
        
        setPosition({ x: newX, y: newY });
      }
      
      if (isResizing) {
        const deltaX = e.clientX - dragStartPos.current.x;
        const deltaY = e.clientY - dragStartPos.current.y;
        
        let newWidth = initialSize.current.width;
        let newHeight = initialSize.current.height;
        let newX = initialPos.current.x;
        let newY = initialPos.current.y;
        
        // 根據方向調整大小
        if (resizeDirection.includes('e')) {
          newWidth = Math.max(300, Math.min(initialSize.current.width + deltaX, window.innerWidth - position.x));
        }
        if (resizeDirection.includes('w')) {
          const widthDelta = -deltaX;
          newWidth = Math.max(300, initialSize.current.width + widthDelta);
          if (newWidth !== initialSize.current.width + widthDelta) {
            newX = initialPos.current.x;
          } else {
            newX = Math.max(0, initialPos.current.x + deltaX);
          }
        }
        if (resizeDirection.includes('s')) {
          newHeight = Math.max(300, Math.min(initialSize.current.height + deltaY, window.innerHeight - position.y));
        }
        if (resizeDirection.includes('n')) {
          const heightDelta = -deltaY;
          newHeight = Math.max(300, initialSize.current.height + heightDelta);
          if (newHeight !== initialSize.current.height + heightDelta) {
            newY = initialPos.current.y;
          } else {
            newY = Math.max(0, initialPos.current.y + deltaY);
          }
        }
        
        setSize({ width: newWidth, height: newHeight });
        setPosition({ x: newX, y: newY });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeDirection("");
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging, isResizing, resizeDirection, position, size]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: inputValue,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // 模擬AI回覆
    setTimeout(() => {
      const aiMessage: Message = {
        role: "assistant",
        content: "感謝您的提問。這是一個AI助手功能的演示。若需要完整的AI功能，請聯繫管理員啟用AI服務。",
      };
      setMessages((prev) => [...prev, aiMessage]);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* 懸浮按鈕 */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-[9999] hover:scale-110 transition-transform"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* 對話視窗 */}
      {isOpen && (
        <Card 
          ref={cardRef}
          className={cn(
            "fixed shadow-2xl z-[9999] flex flex-col",
            isDragging && "cursor-grabbing"
          )}
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: `${size.width}px`,
            height: `${size.height}px`,
          }}
        >
          {/* 縮放控制點 - 四角 */}
          <div 
            className="resize-handle absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-50"
            onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
          />
          <div 
            className="resize-handle absolute top-0 right-0 w-4 h-4 cursor-ne-resize z-50"
            onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
          />
          <div 
            className="resize-handle absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-50"
            onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
          />
          <div 
            className="resize-handle absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50"
            onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
          />
          {/* 縮放控制點 - 四邊 */}
          <div 
            className="resize-handle absolute top-0 left-4 right-4 h-2 cursor-n-resize z-50 hover:bg-primary/20"
            onMouseDown={(e) => handleResizeMouseDown(e, 'n')}
          />
          <div 
            className="resize-handle absolute bottom-0 left-4 right-4 h-2 cursor-s-resize z-50 hover:bg-primary/20"
            onMouseDown={(e) => handleResizeMouseDown(e, 's')}
          />
          <div 
            className="resize-handle absolute left-0 top-4 bottom-4 w-3 cursor-w-resize z-50 hover:bg-primary/20"
            onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
          />
          <div 
            className="resize-handle absolute right-0 top-4 bottom-4 w-3 cursor-e-resize z-50 hover:bg-primary/20"
            onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
          />

          {/* 標題欄 - 可拖移 */}
          <div 
            className={cn(
              "flex items-center justify-between p-4 border-b cursor-grab select-none",
              isDragging && "cursor-grabbing"
            )}
            onMouseDown={handleMouseDown}
          >
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">AI助手</h3>
            </div>
            <div className="flex items-center gap-1">
              <GripHorizontal className="h-4 w-4 text-muted-foreground" />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* 對話區域 */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* 輸入區域 */}
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="輸入訊息..."
                className="flex-1"
              />
              <Button onClick={handleSend} size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
};
