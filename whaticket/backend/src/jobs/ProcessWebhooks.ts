import cron from "node-cron";
import Ticket from "../models/Ticket";
import SendWebhookService from "../services/WebhookService/SendWebhookService";

const ProcessWebhooks = () => {
  // Run every 5 minutes
  cron.schedule("*/5 * * * *", async () => {
    try {
      // Get all unsent tickets
      const unsentTickets = await Ticket.findAll({
        where: { webhook_sent: false }
      });

      // Process each ticket
      for (const ticket of unsentTickets) {
        try {
          await SendWebhookService({
            ticketId: ticket.id,
            companyId: ticket.companyId
          });
        } catch (error) {
          console.error(`Error processing ticket ${ticket.id}:`, error);
          // Continue with next ticket even if one fails
        }
      }
    } catch (error) {
      console.error("Error in webhook processing job:", error);
    }
  });
};

export default ProcessWebhooks; 