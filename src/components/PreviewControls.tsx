import React from "react";
import { Button } from "@/components/ui/button";
import { Monitor, Smartphone, Download, Copy, FileJson, FileType, Play, Loader2, Video as MovieIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DeviceView } from "@/types/chat";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PreviewControlsProps {
  activeView: DeviceView;
  onViewChange: (view: DeviceView) => void;
  onDownload: () => void;
  onDownloadPDF?: () => void;
  onDownloadSVG?: () => void;
  onDownloadVideo?: () => void;
  onCopy?: () => void;
  onStartPlayback?: () => void;
  isPlaybackActive?: boolean;
}

export function PreviewControls({
  activeView,
  onViewChange,
  onDownload,
  onDownloadPDF,
  onDownloadSVG,
  onDownloadVideo,
  onCopy,
  onStartPlayback,
  isPlaybackActive
}: PreviewControlsProps) {
  const views: { id: DeviceView; icon: React.ElementType; label: string }[] = [
    { id: 'desktop', icon: Monitor, label: 'Desktop' },
    { id: 'mobile', icon: Smartphone, label: 'Mobile' },
  ];

  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-4 bg-card border border-border rounded-full py-4 px-2 shadow-lg z-50">
      <div className="flex flex-col items-center bg-secondary rounded-full p-1 gap-1">
        {views.map((view) => {
          const Icon = view.icon;
          return (
            <button
              key={view.id}
              onClick={() => onViewChange(view.id)}
              className={cn(
                "p-2 rounded-full transition-all duration-200",
                activeView === view.id
                  ? "bg-card shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              title={view.label}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      <div className="w-6 h-px bg-border" />

      <div className="flex flex-col gap-2">
        {onCopy && (
          <Button onClick={onCopy} variant="outline" size="icon" className="rounded-full w-10 h-10" title="Copy Image">
            <Copy className="w-4 h-4" />
          </Button>
        )}

        {onStartPlayback && (
          <Button
            onClick={onStartPlayback}
            disabled={isPlaybackActive}
            variant="outline"
            size="icon"
            className="rounded-full w-10 h-10"
            title="Play Simulation"
          >
            {isPlaybackActive ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <Play className="w-4 h-4" />}
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" className="rounded-full w-10 h-10" title="Export Mockup">
              <Download className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="left" className="w-40">
            <DropdownMenuItem onClick={onDownload} className="cursor-pointer">
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </DropdownMenuItem>
            {onDownloadPDF && (
              <DropdownMenuItem onClick={onDownloadPDF} className="cursor-pointer">
                <FileType className="w-4 h-4 mr-2" />
                Download PDF
              </DropdownMenuItem>
            )}
            {onDownloadSVG && (
              <DropdownMenuItem onClick={onDownloadSVG} className="cursor-pointer">
                <FileJson className="w-4 h-4 mr-2" />
                Download SVG
              </DropdownMenuItem>
            )}
            {onDownloadVideo && (
              <DropdownMenuItem onClick={onDownloadVideo} className="cursor-pointer">
                <MovieIcon className="w-4 h-4 mr-2" />
                Download MP4
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
