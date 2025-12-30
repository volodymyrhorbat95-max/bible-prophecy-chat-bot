import { FlowBuilderModel } from "../../models/FlowBuilder";
import { WebhookModel } from "../../models/Webhook";
import { randomString } from "../../utils/randomCode";

interface node {
    id: string,
    position: { x: number, y: number },
    data: { 
        label: string
        sec?: number
        title?: string
        text?: string
        webhookUrl?: string
    },
    type: string,
    style: { backgroundColor: string, color: string }
}

interface body {
    nodes : node
    idFlow: number
    connections: any
}


interface Request {
  companyId: number;
  bodyData: {
    idFlow: number;
    nodes: any[];
    connections: any[];
  }
}

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

const FlowUpdateDataService = async ({
  companyId,
  bodyData
}: Request): Promise<String> => {
  try {
    // Find all webhook nodes and validate their URLs
    const webhookNodes = bodyData.nodes.filter(node => node.type === "webhook");
    
    // Validate all webhook URLs
    for (const node of webhookNodes) {
      if (!node.data.webhookUrl) {
        throw new Error(`Webhook URL is required for node ${node.id}`);
      }
      if (!isValidUrl(node.data.webhookUrl)) {
        throw new Error(`Invalid webhook URL for node ${node.id}`);
      }
    }
    // Extract all webhook URLs
    const webhookUrls = webhookNodes.map(node => node.data.webhookUrl);
    console.log(webhookUrls)
    // Update flow with webhook URLs
    const [updated] = await FlowBuilderModel.update({ 
      flow: {
        nodes: bodyData.nodes,
        connections: bodyData.connections
      },
      webhook_url: webhookUrls[0] // Store all webhook URLs
    }, {
      where: {id: bodyData.idFlow, company_id: companyId}
    });

    if (!updated) {
      throw new Error("Flow not found or update failed");
    }

    return 'ok';
  } catch (error) {
    console.error("Error updating flow:", error);
    throw error;
  }
};

export default FlowUpdateDataService;
