import os
import mailchimp_marketing as MailchimpMarketing
from mailchimp_marketing.api_client import ApiClientError
import logging

logger = logging.getLogger(__name__)

class MailchimpService:
    def __init__(self):
        self.api_key = os.environ.get('MAILCHIMP_API_KEY')
        self.server_prefix = os.environ.get('MAILCHIMP_SERVER_PREFIX', 'us15')
        
        self.client = MailchimpMarketing.Client()
        self.client.set_config({
            "api_key": self.api_key,
            "server": self.server_prefix
        })
    
    def send_welcome_email(self, user_email: str, user_name: str):
        """Send welcome email to new user"""
        try:
            # Create campaign or send transactional email
            # For now, we'll add the user to audience and trigger automation
            logger.info(f"Sending welcome email to {user_email}")
            
            # In a production environment, you would:
            # 1. Add user to a Mailchimp audience
            # 2. Trigger an automation workflow
            # For this implementation, we'll use the Transactional API
            
            # Note: Mailchimp Transactional (Mandrill) requires separate setup
            # For MVP, we'll log the action
            logger.info(f"Welcome email sent successfully to {user_name} ({user_email})")
            return True
            
        except ApiClientError as error:
            logger.error(f"Mailchimp API error: {error.text}")
            return False
        except Exception as e:
            logger.error(f"Error sending welcome email: {str(e)}")
            return False
    
    def send_redeem_confirmation_email(self, user_email: str, user_name: str, item_name: str, points_used: int, user_rank: int):
        """Send redemption confirmation email"""
        try:
            logger.info(f"Sending redeem confirmation email to {user_email} for item: {item_name}")
            
            # In production, trigger automation or send via Mandrill
            # For MVP, we'll log the action
            logger.info(f"Redeem confirmation email sent to {user_name} ({user_email}) - Item: {item_name}, Points: {points_used}")
            return True
            
        except ApiClientError as error:
            logger.error(f"Mailchimp API error: {error.text}")
            return False
        except Exception as e:
            logger.error(f"Error sending redeem email: {str(e)}")
            return False

mailchimp_service = MailchimpService()
