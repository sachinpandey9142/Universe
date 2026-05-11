import { MarketplaceModel } from '../models/Marketplace';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { EventModel } from '../models/Event'; // assuming this will exist
import { UserModel } from '../models/User';

export class AiAssistantService {
  /**
   * Process a user query and return an intelligent response based on campus context
   */
  public async processQuery(query: string, userId: string, universityId: string, location?: { lat: number, lng: number }) {
    const q = query.toLowerCase();
    
    // Simple intent matching (would be replaced by actual NLP/LLM)
    if (q.includes('hostel') || q.includes('pg') || q.includes('room')) {
      return this.suggestHostels(universityId, location);
    }
    
    if (q.includes('food') || q.includes('eat') || q.includes('cafe')) {
      return this.suggestFood(universityId, location);
    }
    
    if (q.includes('buy') || q.includes('sell') || q.includes('book') || q.includes('cycle')) {
      return this.suggestMarketplace(universityId);
    }

    return {
      text: "I'm your Campus AI! I can help you find hostels, good food spots, active events, or things to buy nearby. What are you looking for?",
      contextData: null
    };
  }

  private async suggestHostels(universityId: string, location?: { lat: number, lng: number }) {
    // In a real scenario, use location and semantic search
    const hostels = await HostelModel.find({ universityId }).limit(3);
    
    return {
      text: "Here are some of the top-rated hostels near your campus:",
      contextData: {
        type: 'hostels',
        items: hostels
      }
    };
  }

  private async suggestFood(universityId: string, location?: { lat: number, lng: number }) {
    const foodPlaces = await FoodPlaceModel.find({ universityId }).sort({ rating: -1 }).limit(3);
    
    return {
      text: "Check out these popular food spots students love right now:",
      contextData: {
        type: 'food',
        items: foodPlaces
      }
    };
  }

  private async suggestMarketplace(universityId: string) {
    const items = await MarketplaceModel.find({ universityId, status: 'active' }).limit(3);
    
    return {
      text: "Here are some recent listings on the campus marketplace that might interest you:",
      contextData: {
        type: 'marketplace',
        items: items
      }
    };
  }
}

export const aiAssistantService = new AiAssistantService();
