"""
Celery tasks for results aggregation and caching.
Handles real-time vote counting and result compilation.
"""

from celery import shared_task
from django.core.cache import cache
from django.db.models import Count
from .models import *
from ballots.models import Vote
from elections.models import Election, Position
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import logging

logger = logging.getLogger('pwanivote')


@shared_task
def aggregate_election_results(election_id=None):
    """
    Aggregate and cache election results.
    If election_id is None, aggregates all active elections.
    """
    if election_id:
        elections = Election.objects.filter(id=election_id, is_active=True)
    else:
        elections = Election.objects.filter(is_active=True)
    
    aggregated_count = 0
    
    for election in elections:
        # Count total votes
        total_votes = Vote.objects.filter(election=election).count()
        
        # Aggregate votes per candidate
        candidates_with_votes = Candidate.objects.filter(election=election, is_active=True).annotate(
            votes_count=Count('votes')
        ).order_by('-votes_count')
        
        results_data = {
            'election_id': election.id,
            'election_title': election.title,
            'total_votes': total_votes,
            'results': [
                {
                    'candidate_id': cand.id,
                    'name': cand.name,
                    'party': cand.party_name,
                    'votes': cand.votes_count,
                    'percentage': (cand.votes_count / total_votes * 100) if total_votes > 0 else 0
                }
                for cand in candidates_with_votes
            ]
        }
        
        # Cache results for 5 minutes
        cache_key = f'election_results_{election.id}'
        cache.set(cache_key, results_data, timeout=300)

        # Notify websocket subscribers about updated results
        try:
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(
                f'election_{election.id}',
                {
                    'type': 'results.updated',
                    'results': results_data
                }
            )
        except Exception as e:
            logger.exception(f"Failed to send websocket update for election {election.id}: {e}")
        
        aggregated_count += 1
        logger.info(f"Aggregated results for election {election.id}: {total_votes} votes")
    
    return f"Aggregated {aggregated_count} elections"


@shared_task
def invalidate_election_cache(election_id):
    """
    Invalidate cached results when a new vote is cast.
    """
    cache_key = f'election_results_{election_id}'
    cache.delete(cache_key)
    
    # Trigger immediate re-aggregation
    aggregate_election_results.delay(election_id)
    
    logger.info(f"Invalidated cache for election {election_id}")
    return f"Cache invalidated for election {election_id}"


@shared_task
def generate_final_results_report(election_id):
    """
    Generate comprehensive final results report when election closes.
    """
    try:
        election = Election.objects.get(id=election_id)
        
        # Aggregate final results
        aggregate_election_results(election_id)
        
        # Additional analytics
        total_votes = Vote.objects.filter(election=election).count()
        from accounts.models import VoterProfile
        total_registered = VoterProfile.objects.all().count()
        turnout = (total_votes / total_registered * 100) if total_registered > 0 else 0
        
        report_data = {
            'election': election.title,
            'total_votes': total_votes,
            'total_registered': total_registered,
            'turnout_percentage': turnout,
            'status': 'completed'
        }
        
        # Cache final report indefinitely
        cache.set(f'final_report_{election_id}', report_data, timeout=None)
        
        logger.info(f"Generated final report for election {election_id}")
        return report_data
        
    except Election.DoesNotExist:
        logger.error(f"Election {election_id} not found")
        return None
