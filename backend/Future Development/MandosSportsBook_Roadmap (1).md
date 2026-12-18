# MandosSportsBook — Future Development Checklist

December 7, 2026 | NFL Pool development roadmap

## 1. NFL Pool functionality — High priority
- [ ] Fix Week 18 submission when there is no Monday Night Football game.
- [ ] Use a designated final game as the Week 18 total points tiebreaker.
- [ ] Handle weeks with multiple Monday night games.
- [ ] Verify automatic Wednesday-to-Tuesday weekly rollover.
- [ ] Require members to select a team for every game before submitting.
- [ ] Require valid total points before submitting.
- [ ] Prevent accidental duplicate submissions while allowing intentional multiple entries.
- [ ] Prevent members from submitting or changing picks after the applicable deadline.

## 2. ESPN API and schedule automation
- [ ] Automate NFL schedule synchronization.
- [ ] Handle postponed, canceled, and rescheduled games.
- [ ] Automatically update kickoff times when ESPN changes the schedule.
- [ ] Handle ESPN API failures and connection timeouts.
- [ ] Add synchronization logging and error reporting.
- [ ] Verify schedule completeness before updating the database.
- [ ] Protect the schedule synchronization endpoint with administrator authorization.

## 3. NFL Pool results and scoring
- [ ] Retrieve final scores and game statuses from ESPN.
- [ ] Automatically determine winning teams.
- [ ] Compare member picks against actual winning teams.
- [ ] Highlight correct picks in green.
- [ ] Highlight incorrect picks in red.
- [ ] Handle tied NFL games.
- [ ] Calculate total correct and incorrect picks for each entry.
- [ ] Calculate actual total points for the tiebreaker game.
- [ ] Calculate the difference between predicted and actual total points.
- [ ] Automatically rank entries and determine weekly pool winners.
- [ ] Handle entries that remain tied after the tiebreaker.
- [ ] Add a weekly leaderboard and season standings.

## 4. Database improvements
- [ ] Add a season column to pick_cards.
- [ ] Associate all member entries and results with the correct NFL season.
- [ ] Review and repair older entries containing legacy Odds API game IDs.
- [ ] Add appropriate database indexes and constraints.
- [ ] Store game scores, winning teams, and game statuses.
- [ ] Establish automatic database backups.
- [ ] Test database backup restoration.
- [ ] Review database connection management and transaction error handling.

## 5. Frontend and user experience
- [ ] Add a week selector to the NFL Pool Results page.
- [ ] Allow members to view previous weeks.
- [ ] Add a My Entries page.
- [ ] Display the number of selected teams versus total games.
- [ ] Allow members to remove or change selections before submission.
- [ ] Add a confirmation screen before submitting picks.
- [ ] Disable the Submit button while a request is processing.
- [ ] Display submission confirmation and entry code.
- [ ] Display game statuses and final scores.
- [ ] Add a countdown to the submission deadline.
- [ ] Improve mobile and tablet responsiveness.
- [ ] Hide other members' picks until the appropriate deadline.

## 6. Future NFL seasons
- [ ] Remove hardcoded 2026 season values.
- [ ] Automatically determine the active NFL season.
- [ ] Make the pool season start date configurable.
- [ ] Synchronize future NFL seasons.
- [ ] Preserve historical schedules and member entries.
- [ ] Handle preseason, postseason, and offseason periods appropriately.

## 7. Security improvements
- [ ] Review JWT authentication and expiration handling.
- [ ] Review token storage and session security.
- [ ] Protect member-only backend endpoints.
- [ ] Implement administrator roles and permissions.
- [ ] Validate and sanitize backend request data.
- [ ] Implement API rate limiting.
- [ ] Review password reset security.
- [ ] Secure environment variables and API keys.
- [ ] Restrict production CORS settings.
- [ ] Implement HTTPS in production.
- [ ] Add security and administrative audit logs.
- [ ] Review npm dependencies for vulnerabilities.

## 8. Testing and deployment
- [ ] Test multiple members submitting picks simultaneously.
- [ ] Test multiple entries from the same member.
- [ ] Test automatic weekly rollover.
- [ ] Test Week 18 submission.
- [ ] Test daylight saving time transitions.
- [ ] Test schedule synchronization failures.
- [ ] Create automated frontend and backend tests.
- [ ] Configure production environment variables.
- [ ] Deploy the PostgreSQL database.
- [ ] Deploy the Express backend.
- [ ] Deploy the React frontend.
- [ ] Configure production monitoring and error reporting.

## Already completed or implemented
- [x] PostgreSQL database connection
- [x] ESPN NFL schedule integration
- [x] Synchronization of all 272 games
- [x] Wednesday-to-Tuesday pool week calculation (implemented; rollover verification pending)
- [x] Eastern Time kickoff display
- [x] Monday Night Football detection
- [x] Monday Night Total Points input
- [x] Submit button display
- [x] Consistent ESPN game IDs
- [x] JSONB member pick storage
- [x] Multiple entries per member (implemented)
- [x] Unique entry codes (implemented)
- [x] Week 13 historical pick repair
- [x] Member picks displayed in results table

## Recommended development order
1. Verify Week 14 automatic rollover — Critical
2. Fix Week 18 tiebreaker and submission — Critical
3. Pick validation and submission deadlines — Critical
4. Automatic scoring and winning teams — High
5. Weekly rankings and pool winners — High
6. Automatic ESPN synchronization — High
7. Historical results and week selector — Medium
8. Database improvements — Medium
9. Frontend improvements — Medium
10. Future season support — Medium
11. Security hardening — High (throughout development)
12. Production testing and deployment — Final phase

Some tasks are recommended enhancements rather than confirmed defects. Review existing code before making changes. The Week 18 tiebreaker rule is a proposal, not a finalized requirement.
