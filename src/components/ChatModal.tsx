import React from 'react';
import { Heart, MessageCircle, Sparkles, X } from 'lucide-react';
import { TENANT_ARCHETYPES } from '../engine/constants';
import { formatRupiah } from '../engine/economy';
import { ChatMessage } from '../engine/types';

interface ChatModalProps {
  chats: ChatMessage[];
  onReply: (chatId: string, optionIndex: number) => void;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ chats, onReply, onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-cocoa-900/45 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-cream-50 border-2 border-cocoa-700/15 shadow-cozy-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-sage-500 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/20">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">Grup Anak Kos Melati 🏡</h2>
              <p className="text-[11px] text-white/85 font-semibold">
                Balas curhatan buat bonus Rupiah, Poin Hati, & kepuasan!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-white/15 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4EFE6] safe-bottom">
          {chats.length === 0 ? (
            <div className="rounded-2xl bg-white/90 p-6 text-center space-y-2 border border-cocoa-700/10">
              <Sparkles className="h-7 w-7 mx-auto text-sage-500" />
              <p className="text-sm font-extrabold text-cocoa-900">Grup masih sepi nih, Juragan!</p>
              <p className="text-xs text-cocoa-700">
                Terima penyewa di Kamar 101 dulu, nanti mereka bakal mulai curhat & ngobrol seru di sini.
              </p>
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className="rounded-2xl bg-white p-3.5 shadow-sm border border-cocoa-700/10 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-black text-white"
                      style={{ backgroundColor: chat.avatarColor }}
                    >
                      {chat.tenantName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-cocoa-900">{chat.tenantName}</p>
                      <p className="text-[10.5px] font-semibold text-cocoa-700">
                        {TENANT_ARCHETYPES[chat.archetype].title}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-cocoa-700/60">
                    Hari {chat.day} • {chat.timeText}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-cocoa-900 leading-relaxed bg-cream-100/80 rounded-xl p-2.5">
                  {chat.text}
                </p>

                {!chat.resolved ? (
                  <div className="space-y-1.5 pt-1">
                    {chat.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onReply(chat.id, idx)}
                        className="w-full text-left rounded-xl border-2 border-sage-200 bg-sage-100/60 hover:bg-sage-100 hover:border-sage-400 active:scale-99 p-2.5 transition"
                      >
                        <p className="text-xs font-bold text-cocoa-900">{opt.label}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[10.5px] font-extrabold">
                          <span className="text-emerald-700">+{formatRupiah(opt.rupiahBonus)}</span>
                          <span className="flex items-center gap-0.5 text-rose-600">
                            <Heart className="h-3 w-3 fill-rose-500" /> +{opt.heartsBonus}
                          </span>
                          <span className="text-amber-700">+{opt.satisfactionBonus}% Puas</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  chat.chosenOptionIndex !== null && (
                    <div className="ml-6 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-900">
                      <p className="font-extrabold text-[10px] text-emerald-700 mb-0.5">
                        Balasan Juragan:
                      </p>
                      <p className="font-medium">
                        {chat.options[chat.chosenOptionIndex]?.replyText}
                      </p>
                    </div>
                  )
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
