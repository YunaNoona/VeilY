import { useState, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatPreview } from "@/components/ChatPreview";
import { PreviewControls } from "@/components/PreviewControls";
import { useChatState } from "@/hooks/useChatState";
import { useScreenshot } from "@/hooks/useScreenshot";
import { useVideoExport } from "@/hooks/useVideoExport";
import { DeviceView } from "@/types/chat";

const Index = () => {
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
    handleReorderMessages,
    handleLoadProject,
    handleStartPlayback,
  } = useChatState();

  const [deviceView, setDeviceView] = useState<DeviceView>('mobile');
  const chatPreviewRef = useRef<HTMLDivElement>(null);
  const { downloadScreenshot, downloadPDF, downloadSVG, copyScreenshot } = useScreenshot(chatPreviewRef);
  const { startRecording, encodeVideo, isRecording, isEncoding, status } = useVideoExport();

  const activePerson = chatState.people.find(p => p.id === 'user') || null;

  const handleRecordVideo = async () => {
    if (!chatPreviewRef.current) return;

    // 1. Start capturing frames
    const recorder = await startRecording(chatPreviewRef.current);

    // 2. Start playback
    await handleStartPlayback();

    // 3. Small buffer to capture the final state
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 4. Stop capture and get frames
    const frames = await recorder.stop();

    // 5. Encode to MP4
    await encodeVideo(frames, `mockly-${chatState.platform}`);
  };

  return (
    <div className="flex h-full bg-background animate-in fade-in duration-300 overflow-hidden">
      <Sidebar
        chatState={chatState}
        onPlatformChange={handlePlatformChange}
        onChatTypeChange={handleChatTypeChange}
        onAddMessage={handleAddMessage}
        onRemoveMessage={handleRemoveMessage}
        onUpdatePerson={handleUpdatePerson}
        onUpdateMessage={handleUpdateMessage}
        onAddPerson={handleAddPerson}
        onRemovePerson={handleRemovePerson}
        onAppearanceChange={handleAppearanceChange}
        onReorderMessages={handleReorderMessages}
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

export default Index;

