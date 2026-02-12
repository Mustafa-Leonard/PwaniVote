import os
import django
import datetime
from django.utils import timezone

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from elections.models import Election, Position
from candidates.models import Candidate
from accounts.models import Account, VoterProfile
from notifications.models import Notification
from geography.models import County, Constituency, Ward, PollingStation

def seed():
    # Clear existing data
    Candidate.objects.all().delete()
    Position.objects.all().delete()
    Election.objects.all().delete()
    Notification.objects.all().delete()
    PollingStation.objects.all().delete()
    Ward.objects.all().delete()
    Constituency.objects.all().delete()
    County.objects.all().delete()
    
    # Create Geography
    mombasa = County.objects.create(name="Mombasa", code="001")
    mvita = Constituency.objects.create(county=mombasa, name="Mvita", code="001-A")
    mji_wa_kale = Ward.objects.create(constituency=mvita, name="Mji wa Kale")
    station = PollingStation.objects.create(ward=mji_wa_kale, name="Old Town Primary School", code="MOM-OT-01")
    
    elections_data = [
        ("General Election 2026", "National leadership selection."),
        ("County Assembly 2026", "Local ward representatives selection.")
    ]

    for title, desc in elections_data:
        election = Election.objects.create(
            title=title,
            description=desc,
            start_time=timezone.now(),
            end_time=timezone.now() + datetime.timedelta(days=30),
            is_active=True
        )
        
        # Create Positions
        if "General" in title:
            positions = [("President", "National"), ("Governor", "County"), ("Senator", "National")]
        else:
            positions = [("MCA", "Ward")]
            
        for p_title, p_level in positions:
            pos = Position.objects.create(
                election=election,
                title=p_title,
                level=p_level
            )
            
            # Add sample candidates per position
            Candidate.objects.create(
                election=election,
                position=pos,
                name=f"{p_title} Candidate Alpha",
                party_name="Coast Unity Party",
                biography="A visionary leader committed to transparency."
            )
            Candidate.objects.create(
                election=election,
                position=pos,
                name=f"{p_title} Candidate Beta",
                party_name="Pwani First Alliance",
                biography="Dedicated to sustainable regional growth."
            )

    print("Geography, Elections, Positions and Candidates seeded successfully.")

    # testvoter setup
    admin_user = Account.objects.filter(username="admin").first()
    if not admin_user:
        admin_user = Account.objects.create_superuser(
            username="admin",
            password="password123",
            first_name="Admin",
            last_name="User",
            email="admin@pwanivote.ke",
            national_id="00000000",
            phone_number="+254700000000"
        )
        print("Admin user created.")

    test_voter = Account.objects.filter(username="testvoter").first()
    if not test_voter:
        test_voter = Account.objects.create_user(
            username="testvoter",
            password="password123",
            first_name="Test",
            last_name="Voter",
            email="voter@test.com",
            national_id="12345678",
            phone_number="+254711000000"
        )
        # Create VoterProfile
        VoterProfile.objects.create(
            user=test_voter,
            voter_number="V-12345-MOM",
            county=mombasa,
            constituency=mvita,
            ward=mji_wa_kale,
            polling_station=station,
            is_verified=True,
            has_biometric=True
        )
        print("Test voter created.")

if __name__ == "__main__":
    seed()
