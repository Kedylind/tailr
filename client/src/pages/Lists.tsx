import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, MapPin, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/lib/userContext";
import { useUserLists, useCreateList, type List } from "@/lib/api";

export default function Lists() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  
  const { data: lists = [], isLoading } = useUserLists(currentUser?.id || '');
  const createList = useCreateList();

  const handleCreateList = () => {
    if (!currentUser || !newListName.trim()) return;
    
    createList.mutate({
      userId: currentUser.id,
      name: newListName,
      description: newListDescription || undefined
    }, {
      onSuccess: () => {
        setShowCreateModal(false);
        setNewListName('');
        setNewListDescription('');
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#000080] italic text-xl">My Lists</h1>
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="p-2 -mr-2"
            data-testid="button-create-list"
          >
            <Plus className="h-5 w-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Lists Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#000080]" />
        </div>
      ) : lists.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <MapPin className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">No lists yet</h3>
          <p className="text-gray-500 text-sm mb-4">Create your first list to save your favorite spots</p>
          <Button onClick={() => setShowCreateModal(true)} className="bg-[#000080]">
            <Plus className="h-4 w-4 mr-2" />
            Create List
          </Button>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-2 gap-4">
          {lists.map((list) => (
            <motion.button
              key={list.id}
              onClick={() => navigate(`/lists/${list.id}`)}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 text-left"
              whileTap={{ scale: 0.98 }}
              data-testid={`list-${list.id}`}
            >
              <div className="aspect-square bg-gradient-to-br from-[#000080]/10 to-[#000080]/30 flex items-center justify-center">
                <MapPin className="h-12 w-12 text-[#000080]/50" />
              </div>
              <div className="p-3">
                <h3 className="font-medium text-gray-900 truncate">{list.name}</h3>
                {list.description && (
                  <p className="text-sm text-gray-500 truncate">{list.description}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Create List Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white rounded-t-3xl w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-xl">Create New List</h3>
                <button onClick={() => setShowCreateModal(false)}>
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">List Name</label>
                  <Input
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="e.g., Date Night Spots"
                    className="bg-gray-50"
                    data-testid="input-list-name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Description (optional)</label>
                  <Textarea
                    value={newListDescription}
                    onChange={(e) => setNewListDescription(e.target.value)}
                    placeholder="What's this list about?"
                    className="resize-none bg-gray-50"
                    rows={3}
                    data-testid="input-list-description"
                  />
                </div>

                <Button
                  onClick={handleCreateList}
                  disabled={!newListName.trim() || createList.isPending}
                  className="w-full bg-[#000080]"
                  data-testid="button-save-list"
                >
                  {createList.isPending ? 'Creating...' : 'Create List'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
