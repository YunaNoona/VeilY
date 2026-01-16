import { useState, useRef, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatPreview } from "@/components/ChatPreview";
import { PreviewControls } from "@/components/PreviewControls";
import { useChatState } from "@/hooks/useChatState";
import { useScreenshot } from "@/hooks/useScreenshot";
import { useVideoExport } from "@/hooks/useVideoExport";
import { DeviceView } from "@/types/chat";

const AIChat = () => {
  const {
    chatState,
    handlePlatformChange,
    handleChatTypeChange,
    handleAddMessage,
    handleRemoveMessage,
    handleUpdatePerson,
    handleAddPerson,
    handleRemovePerson,
    handleUpdateMessage,
    handleAppearanceChange,
    handleAiModelChange,
    handleSetTyping,
    handleLoadProject,
    handleStartPlayback,
  } = useChatState();

  // Set default to ChatGPT when entering AI Chat if not set
  useEffect(() => {
    const aiPlatforms = ['chatgpt', 'claude', 'gemini', 'grok'];
    if (!aiPlatforms.includes(chatState.platform)) {
      handlePlatformChange('chatgpt');
    }
  }, []);

  const [deviceView, setDeviceView] = useState<DeviceView>('mobile');
  const chatPreviewRef = useRef<HTMLDivElement>(null);
  const { downloadScreenshot, downloadPDF, downloadSVG, copyScreenshot } = useScreenshot(chatPreviewRef);
  const { startRecording, encodeVideo, isRecording, isEncoding, status } = useVideoExport();

  const activePerson = chatState.people.find(p => p.id === 'user') || null;

  const handleRecordVideo = async () => {
    if (!chatPreviewRef.current) return;
    const recorder = await startRecording(chatPreviewRef.current);
    await handleStartPlayback();
    await new Promise(resolve => setTimeout(resolve, 1000));
    const frames = await recorder.stop();
    await encodeVideo(frames, `mockly-${chatState.platform}`);
  };

  const handleAddMessageAI = async (text: string, isOwn: boolean, image?: string) => {
    // Add user's message
    handleAddMessage(text, isOwn, image);

    // Only simulate AI response if it's the USER sending a message
    if (isOwn) {
      handleSetTyping?.(true);

      // Typical AI response delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      const aiResponse = "This is a simulated AI response tailored to your request. I can help you design and build high-fidelity mockups for any social media platform!";

      handleSetTyping?.(false);

      // Start with empty message and get its ID
      const aiMessageId = handleAddMessage("", false);

      // Stream the response character by character
      let currentText = "";
      for (const char of aiResponse) {
        currentText += char;
        // Small delay between characters for "typing" effect
        await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 20));
        handleUpdateMessage(aiMessageId, currentText);
      }
    }
  };

  return (
    <div className="flex bg-background animate-in fade-in duration-300 h-full overflow-hidden">
      <Sidebar
        chatState={chatState}
        mode="ai"
        onPlatformChange={handlePlatformChange}
        onChatTypeChange={handleChatTypeChange}
        onAddMessage={handleAddMessageAI}
        onRemoveMessage={handleRemoveMessage}
        onUpdatePerson={handleUpdatePerson}
        onUpdateMessage={handleUpdateMessage}
        onAddPerson={handleAddPerson}
        onRemovePerson={handleRemovePerson}
        onAppearanceChange={handleAppearanceChange}
        onAiModelChange={handleAiModelChange}
        onLoadProject={handleLoadProject}
      />

      <main className="flex-1 relative overflow-y-auto overflow-x-hidden">
        <div className="min-h-full flex flex-col items-center justify-center p-4 lg:p-8 pt-32 pb-20">
          <ChatPreview
            ref={chatPreviewRef}
            platform={chatState.platform}
            messages={chatState.messages}
            people={chatState.people}
            activePerson={activePerson}
            chatType={chatState.chatType}
            deviceView={deviceView}
            appearance={chatState.appearance}
            aiModel={chatState.aiModel}
            isTyping={chatState.isTyping}
            onUpdateMessage={handleUpdateMessage}
            onUpdatePerson={handleUpdatePerson}
            onUpdateAppearance={handleAppearanceChange}
          />
        </div>

        <PreviewControls
          activeView={deviceView}
          onViewChange={setDeviceView}
          onDownload={() => downloadScreenshot(`mockly-${chatState.platform}`)}
          onDownloadPDF={() => downloadPDF(`mockly-${chatState.platform}`)}
          onDownloadSVG={() => downloadSVG(`mockly-${chatState.platform}`)}
          onDownloadVideo={handleRecordVideo}
          onCopy={copyScreenshot}
          onStartPlayback={handleStartPlayback}
          isPlaybackActive={chatState.isPlaybackActive || isRecording || isEncoding}
        />

        {(isRecording || isEncoding) && (
          <div className="fixed bottom-24 right-8 bg-primary/90 text-primary-foreground px-4 py-2 rounded-full shadow-lg animate-bounce flex items-center gap-2 z-50">
            <div className="w-2 h-2 bg-white rounded-full animate-ping" />
            <span className="text-sm font-medium">{status || "Processing..."}</span>
          </div>
        )}
      </main>
    </div>
  );
};

export default AIChat;

