export interface AgentAction {
  type: string
  description: string
  riskLevel: 'low' | 'medium' | 'high'
  requiresApproval: boolean
}

export class AgentSafetyManager {
  private maxActionsPerSession = 10
  private actionHistory: string[] = []
  private bannedActions = ['delete_user_data', 'modify_permissions', 'external_api_calls']

  constructor(private userId: string) {}

  async validateMessage(message: string): Promise<void> {
    // Check for action requests in the message
    const actionKeywords = ['delete', 'remove', 'modify', 'change', 'update', 'send', 'post']
    const hasActionKeyword = actionKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    )

    if (hasActionKeyword) {
      await this.validateActionRequest(message)
    }
  }

  private async validateActionRequest(message: string): Promise<void> {
    // Check action count
    if (this.actionHistory.length >= this.maxActionsPerSession) {
      throw new Error('Action limit exceeded - human approval required')
    }

    // Check for banned actions
    const hasBannedAction = this.bannedActions.some(action => 
      message.toLowerCase().includes(action)
    )

    if (hasBannedAction) {
      throw new Error('This action requires explicit user consent')
    }

    // Log the action request
    this.actionHistory.push(message)
  }

  async requireApproval(action: AgentAction): Promise<boolean> {
    // Implementation for approval gates
    // This would typically involve UI prompts or workflow systems
    return action.riskLevel === 'high'
  }

  logAgentActivity(action: string, result: any): void {
    console.log(`Agent activity: ${action}`, { 
      userId: this.userId,
      timestamp: new Date(),
      result 
    })
  }
}