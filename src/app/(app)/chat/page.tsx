'use client'

import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'
import { formatDistanceToNow } from 'date-fns'

type Message = Database['public']['Tables']['messages']['Row']
type Task = Database['public']['Tables']['tasks']['Row']

export default function ChatPage() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const taskId = searchParams.get('task')

  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(taskId)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    // Fetch tasks the user is involved in (creator or worker)
    async function fetchTasks() {
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .or(`creator_id.eq.${user!.id},worker_id.eq.${user!.id}`)
        .neq('status', 'open')
        .order('created_at', { ascending: false })
      const taskData = (data ?? []) as Task[]
      setTasks(taskData)
      if (!selectedTaskId && taskData[0]) setSelectedTaskId(taskData[0].id)
    }
    fetchTasks()
  }, [user])

  useEffect(() => {
    if (!selectedTaskId) return
    fetchMessages()

    // Realtime subscription
    const channel = supabase
      .channel(`task-chat-${selectedTaskId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `task_id=eq.${selectedTaskId}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message])
        scrollToBottom()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [selectedTaskId])

  async function fetchMessages() {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('task_id', selectedTaskId!)
      .order('created_at', { ascending: true })
    setMessages(data ?? [])
    scrollToBottom()
  }

  function scrollToBottom() {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !user || !selectedTaskId) return
    setSending(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('messages') as any).insert({
      task_id: selectedTaskId,
      sender_id: user.id,
      content: newMessage.trim(),
    })
    setNewMessage('')
    setSending(false)
  }

  const selectedTask = tasks.find(t => t.id === selectedTaskId)

  return (
    <div className="flex h-[calc(100vh-160px)]">
      {/* Task List Sidebar */}
      <div className="w-72 border-r-4 border-outline-variant bg-surface-container-low flex flex-col overflow-y-auto">
        <div className="p-4 border-b-4 border-outline-variant">
          <h2 className="font-black uppercase text-on-surface text-sm tracking-widest">ACTIVE_CHATS</h2>
        </div>
        {tasks.length === 0 ? (
          <div className="p-4 text-on-surface-variant text-xs uppercase">NO ACTIVE TASKS</div>
        ) : (
          tasks.map(task => (
            <button
              key={task.id}
              onClick={() => setSelectedTaskId(task.id)}
              className={`w-full text-left p-4 border-b-2 border-outline-variant transition-none ${
                selectedTaskId === task.id ? 'bg-surface-container-high border-l-4 border-primary-fixed' : 'hover:bg-surface-container-high'
              }`}
            >
              <p className="font-bold uppercase text-xs mb-1 text-on-surface line-clamp-1">{task.title}</p>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 ${task.status === 'in_progress' ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                {task.status}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedTask ? (
          <>
            {/* Chat header */}
            <div className="p-4 border-b-4 border-outline-variant bg-surface-container-low flex items-center gap-4">
              <span className="material-symbols-outlined text-primary-fixed">forum</span>
              <div>
                <h3 className="font-black uppercase text-sm">{selectedTask.title}</h3>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">SECURE_CHANNEL • TASK_ID: {selectedTask.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-on-surface-variant text-xs uppercase tracking-widest py-8">
                  CHANNEL_OPEN // START THE CONVERSATION
                </div>
              )}
              {messages.map(msg => {
                const isMe = msg.sender_id === user?.id
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] p-4 border-4 ${
                      isMe
                        ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed ml-auto'
                        : 'bg-surface-container-low border-outline-variant'
                    }`}>
                      <p className="text-sm font-medium">{msg.content}</p>
                      <p className={`text-[10px] mt-2 uppercase tracking-wider ${isMe ? 'text-on-primary-fixed/60' : 'text-on-surface-variant'}`}>
                        {formatDistanceToNow(new Date(msg.created_at))} ago
                      </p>
                    </div>
                  </motion.div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="p-4 border-t-4 border-outline-variant bg-surface-container-low flex gap-4">
              <input
                type="text"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="TYPE_MESSAGE..."
                className="flex-1 bg-surface-container-high border-4 border-outline px-4 py-3 text-on-surface text-sm focus:border-primary-fixed focus:outline-none uppercase"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="bg-primary-fixed text-on-primary-fixed px-6 py-3 font-black uppercase border-4 border-on-primary-fixed pixel-press disabled:opacity-50"
              >
                SEND
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-on-surface-variant uppercase tracking-widest text-sm">SELECT_A_CHANNEL</p>
          </div>
        )}
      </div>
    </div>
  )
}
