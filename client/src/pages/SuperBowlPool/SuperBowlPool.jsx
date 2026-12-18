import { useGlobalReducer } from "../../hooks/useGlobalReducer.jsx";
import SuperBowlTable from "../../components/SuperBowlTable/SuperBowlTable.jsx";
import "../SuperBowlPool/SuperBowlPool.css";


export default function SuperBowlPool() {
    const season = 2026;

    const { store } = useGlobalReducer();
    const user = store.user
    const isAdmin = user?.isAdmin === true;

    return (
        <div className="super-bowl-pool-container">
            <h2>{season} Super Bowl</h2>
            <SuperBowlTable isAdmin={isAdmin} />
        </div>
    )
} 