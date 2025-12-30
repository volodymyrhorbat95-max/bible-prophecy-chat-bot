import Ticket from "../../models/Ticket";
import { FlowBuilderModel } from "../../models/FlowBuilder";
import { Op } from "sequelize";
import axios from "axios";

interface Request {
  ticketId: number;
  companyId: number;
}

const SendWebhookService = async ({
  ticketId,
  companyId
}: Request): Promise<boolean> => {
  try {
    // Get the ticket data
    const ticket = await Ticket.findOne({
      where: { id: ticketId, companyId }
    });

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    // Get the flow with webhook URL
    const flow = await FlowBuilderModel.findOne({
      where: { company_id: companyId, webhook_url: { [Op.ne]: null } }
    });

    if (!flow || !flow.webhook_url) {
      throw new Error("No webhook URL configured");
    }

    // Prepare ticket data for webhook
    const webhookData = {
      ticketId: ticket.id,
      contactId: ticket.contactId,
      status: ticket.status,
      lastMessage: ticket.lastMessage,
      unreadMessages: ticket.unreadMessages,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      // Add any other relevant ticket data
    };

    // Send data to webhook URL
    await axios.post(flow.webhook_url, webhookData);

    // Update ticket webhook_sent status
    await ticket.update({ webhook_sent: true });

    return true;
  } catch (error) {
    console.error("Error sending webhook:", error);
    return false;
  }
};

export default SendWebhookService; 