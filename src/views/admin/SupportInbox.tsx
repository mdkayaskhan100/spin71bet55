import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc, serverTimestamp, limit, arrayUnion } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { User, Ban, Loader2, Send, MessageSquare } from 'lucide-react';

export default function SupportInbox({ showToast, userData }: { showToast: any, userData: any }) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [replyText, setReplyText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onSnapshot(query(collection(db, 'support_tickets'), orderBy('updatedAt', 'desc'), limit(100)), (snapshot) => {
      const ticketList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTickets(ticketList);
      
      // Update selected ticket if it's currently open
      if (selectedTicket) {
        const updated = ticketList.find(t => t.id === selectedTicket.id);
        if (updated) setSelectedTicket(updated);
      }
    });
    return unsub;
  }, [selectedTicket?.id]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket || isSending) return;
    setIsSending(true);

    const agentMsg = {
      id: Date.now().toString(),
      text: replyText.trim(),
      sender: 'agent',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      await updateDoc(doc(db, 'support_tickets', selectedTicket.id), {
        messages: arrayUnion(agentMsg),
        lastMessage: replyText.trim(),
        updatedAt: serverTimestamp(),
        status: 'open'
      });
      setReplyText("");
    } catch (err) {
      showToast('Reply failed to send', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const closeTicket = async (id: string) => {
    try {
      await updateDoc(doc(db, 'support_tickets', id), { status: 'closed', updatedAt: serverTimestamp() });
      showToast('Ticket closed', 'info');
    } catch (err) {
      showToast('Action failed', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white uppercase tracking-tight">Support Inbox</h2>
        <div className="flex gap-2">
           <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full uppercase border border-emerald-500/30">Live Session</span>
           <span className="text-[10px] font-black text-amber-400 bg-amber-500/20 px-3 py-1 rounded-full uppercase border border-amber-500/30">{tickets.length} Tickets</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="md:col-span-1 bg-[#0d9488] rounded-[32px] border border-white/10 shadow-xl overflow-hidden flex flex-col h-[600px]">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/10">
            <h3 className="text-xs font-black text-teal-300 uppercase tracking-widest">Recent Chats</h3>
            <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg shadow-rose-500/20">
              {tickets.filter(t => t.status === 'open').length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
             {tickets.length === 0 ? (
               <div className="p-12 text-center text-teal-400/50 text-xs font-bold uppercase py-20">
                 No active support tickets.
               </div>
             ) : (
               tickets.map(ticket => (
                <button 
                  key={ticket.id} 
                  onClick={() => setSelectedTicket(ticket)}
                  className={`w-full text-left p-4 border-b border-white/5 transition-all flex items-center gap-3 ${selectedTicket?.id === ticket.id ? 'bg-white/10 border-l-4 border-l-emerald-500 pl-3' : 'hover:bg-white/5'}`}
                >
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${selectedTicket?.id === ticket.id ? 'bg-emerald-500 text-white' : 'bg-white/5 text-teal-400'}`}>
                      <User size={18} />
                   </div>
                   <div className="flex-1 overflow-hidden">
                      <div className="flex justify-between items-center mb-0.5">
                         <span className={`text-sm font-black truncate ${selectedTicket?.id === ticket.id ? 'text-white' : 'text-teal-100'}`}>{ticket.username || 'Anonymous'}</span>
                         <span className="text-[8px] text-teal-400 font-bold uppercase">
                           {ticket.updatedAt?.seconds ? new Date(ticket.updatedAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                         </span>
                      </div>
                      <p className={`text-[10px] truncate ${selectedTicket?.id === ticket.id ? 'text-emerald-400' : 'text-teal-400'}`}>{ticket.lastMessage || '...'}</p>
                   </div>
                </button>
               ))
             )}
          </div>
        </div>

        {/* Chat Window */}
        <div className="md:col-span-2 bg-[#0d9488] rounded-[32px] border border-white/10 shadow-xl flex flex-col h-[600px] overflow-hidden">
           {selectedTicket ? (
             <>
               {/* Chat Header */}
               <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/10 z-10">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                        <User size={24} />
                     </div>
                     <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">{selectedTicket.username}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                           <p className="text-[10px] font-bold text-teal-400 uppercase tracking-widest">Active ID: {selectedTicket.userId}</p>
                        </div>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <button 
                        onClick={() => closeTicket(selectedTicket.id)}
                        className="p-2 text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all"
                        title="Close Ticket"
                     >
                        <Ban size={20} />
                     </button>
                  </div>
               </div>

               {/* Chat Messages */}
               <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black/10 no-scrollbar">
                  {selectedTicket.messages?.map((msg: any) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                       <div className={`max-w-[70%] p-4 rounded-2xl text-sm shadow-lg ${msg.sender === 'agent' ? 'bg-[#0a4a44] text-white rounded-tr-none border border-emerald-500/20' : 'bg-white/5 text-white border border-white/10 rounded-tl-none'}`}>
                          <p className="font-medium leading-relaxed">{msg.text}</p>
                          <div className={`text-[8px] mt-2 font-bold uppercase ${msg.sender === 'agent' ? 'text-teal-400 text-right' : 'text-teal-500'}`}>
                             {msg.time}
                          </div>
                       </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
               </div>

               {/* Chat Footer */}
               <div className="p-6 border-t border-white/5 bg-black/20">
                  <form onSubmit={handleSendReply} className="flex gap-4">
                     <input 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your reply to the user..."
                        className="flex-1 bg-black/20 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 shadow-inner"
                     />
                     <button 
                        type="submit"
                        disabled={!replyText.trim() || isSending}
                        className="px-8 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-teal-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                     >
                        {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                     </button>
                  </form>
               </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
                <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center text-teal-400/50 shadow-inner">
                   <MessageSquare size={40} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-white uppercase tracking-tight">Select a conversation</h3>
                   <p className="text-sm font-bold text-teal-400 mt-2 max-w-xs mx-auto">Click on a user profile from the sidebar to view their messages and respond to their inquiries.</p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

