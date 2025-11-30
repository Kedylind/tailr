import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Star, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/lib/userContext";
import { useList, useRemoveFromList } from "@/lib/api";

export default function ListDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  
  const { data: list, isLoading } = useList(params.id || '');
  const removeFromList = useRemoveFromList();

  const handleRemoveItem = (placeId: string) => {
    if (!params.id) return;
    removeFromList.mutate({ listId: params.id, placeId });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#000080]" />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center">
        <p className="text-gray-500">List not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/lists')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#000080] italic truncate max-w-[200px]">
            {list.name}
          </h1>
          <button 
            onClick={() => navigate('/discovery')} 
            className="p-2 -mr-2"
            data-testid="button-add"
          >
            <Plus className="h-5 w-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* List Info */}
      {list.description && (
        <div className="p-4 bg-white border-b border-gray-100">
          <p className="text-gray-600 text-sm">{list.description}</p>
        </div>
      )}

      {/* Items */}
      {!list.items || list.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <MapPin className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">No places yet</h3>
          <p className="text-gray-500 text-sm mb-4">Start adding venues to this list</p>
          <Button onClick={() => navigate('/discovery')} className="bg-[#000080]">
            Discover Venues
          </Button>
        </div>
      ) : (
        <div className="p-4 space-y-3">
          {list.items.map((item) => (
            <motion.div
              key={item.id}
              className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100"
              whileTap={{ scale: 0.98 }}
              data-testid={`list-item-${item.id}`}
            >
              <img 
                src={item.place?.image} 
                alt={item.place?.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{item.place?.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{item.place?.type}</span>
                </div>
                {item.note && (
                  <p className="text-xs text-gray-400 mt-1 truncate">{item.note}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-[#000080]/10 px-2 py-1 rounded-full">
                  <Star className="h-3 w-3 text-[#000080]" />
                  <span className="text-xs font-bold text-[#000080]">{item.place?.rating}</span>
                </div>
                <button
                  onClick={() => item.place && handleRemoveItem(item.place.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  data-testid={`remove-${item.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
