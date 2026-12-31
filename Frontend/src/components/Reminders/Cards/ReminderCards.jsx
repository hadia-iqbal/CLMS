import "./ReminderCards.css";

function ReminderCards({ items, loading ,activeFilter}) {

    const groups = [
        {
            key: "expired",
            label: "Expired"
        },
        {
            key: "0-30",
            label: "Due in 30 Days"
        },
        {
            key: "31-60",
            label: "Due in 60 Days"
            
        },
        {
            key: "61-90",
            label: "Due in 90 Days"
        }
    ];

    if (loading) {
        return <p>Loading reminders...</p>;
    }

    function render_item(item){
        return (
            <div
                className="reminder_item"
                key={`${item.type}-${item.id}`}
            >
                <div>
                    <strong>{item.name}</strong>

                    <div className="reminder_info">
                        {item.type} · {item.vendor}
                    </div>
                </div>

                <div className="reminder_date">
                    <strong>
                        {item.daysRemaining < 0
                            ? `${Math.abs(item.daysRemaining)} days overdue`
                            : `${item.daysRemaining} days`
                        }
                    </strong>

                    <div className="reminder_info">
                        {new Date(item.date).toLocaleDateString()}
                    </div>
                </div>
            </div>
        );
    }

    
    if (activeFilter && activeFilter !== "all") {
        if (items.length === 0) {
            return <p className="reminder_empty">No reminder available for this category.</p>;
        }

        return (
            <div className="reminder_box reminder_box_full">
                <div className="reminder_box_body">
                    {items.map((item) => render_item(item))}
                </div>
            </div>
        );
    }



    return (
        <div className="reminder_grid">

            {groups.map((group) => {

                const groupItems = items.filter(
                    (item) => item.bucket === group.key
                );

                return (
                    <div
                        key={group.key}
                        className="reminder_box"
                    >

                        <div className="reminder_box_header">

                            <strong>{group.label}</strong>

                            <span className="count_badge">
                                {groupItems.length}
                            </span>

                        </div>

                        <div className="reminder_box_body">

                            {groupItems.map((item) => render_item(item))}
    
                        </div>

                    </div>
                );
            })}

        </div>
    );
}

export default ReminderCards;

