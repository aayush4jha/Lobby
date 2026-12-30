"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CornerBrackets } from "@/components/ui/GameCover";
import { Heart, MessageCircle } from "lucide-react";

type Item = {
  id: string;
  mediaUrl: string;
  mediaType: string;
  author: string;
  username: string;
  avatar: string | null;
  likes: number;
  comments: number;
  game: { slug: string; title: string; accent: string } | null;
};

export function MomentsGrid({ items }: { items: Item[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
      {items.map((p, i) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.3, delay: Math.min(i * 0.02, 0.4), ease: [0.22, 1, 0.36, 1] }}
        >
          <Link href={`/p/${p.id}`} className="relative group block rounded-xl overflow-hidden hairline">
            {p.mediaType === "video" ? (
              <video src={p.mediaUrl} className="w-full aspect-square object-cover" muted />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.mediaUrl} alt="" className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-80" />
            <CornerBrackets color={p.game?.accent ?? "#7C5CFF"} />
            <div className="absolute inset-0 flex flex-col justify-end p-2">
              {p.game && (
                <div className="text-[9px] font-mono uppercase tracking-widest" style={{ color: p.game.accent }}>// {p.game.title}</div>
              )}
              <div className="text-xs font-medium truncate mt-0.5">{p.author}</div>
              <div className="flex items-center gap-2 text-[10px] text-fg-muted font-mono mt-0.5">
                <span className="inline-flex items-center gap-0.5"><Heart size={10} /> {p.likes}</span>
                <span className="inline-flex items-center gap-0.5"><MessageCircle size={10} /> {p.comments}</span>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
