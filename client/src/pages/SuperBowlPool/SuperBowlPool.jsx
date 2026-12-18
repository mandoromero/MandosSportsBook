import SuperBowlTable from "../../components/SuperBowlTable/SuperBowlTable";
import "../SuperBowlPool/SuperBowlPool.css";

export default function SuperBowlPool() {
    const season = 2026;

    return (
        <div className="super-bowl-pool-container">
            <h2>{season} Super Bowl</h2>
            <SuperBowlTable isAdmin={user?.isAdmin === true} />
        </div>
    )
} 