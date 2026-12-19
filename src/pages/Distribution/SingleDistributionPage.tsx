import { useState } from "react";
import { toast } from "react-toastify";
import { useApiRequest } from "../../hooks/useApiRequest";

function SingleDistributionPage({
  item,
  teamMembers,
  refetch,
  roleBasePermissionThree,
  index,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const initialValues = teamMembers.map((member) => {
    const dist = item.distributions.find((d) => d.team_member_id === member.id);
    return dist?.amount || 0;
  });

  const [localData, setLocalData] = useState(initialValues);

  const handleChange = (index, value) => {
    const updated = [...localData];
    updated[index] = Number(value);
    setLocalData(updated);
  };

  const totalDistribution = localData.reduce(
    (sum, val) => sum + Number(val || 0),
    0,
  );
  const exceeds = totalDistribution > Number(item.amount);
  const matches = totalDistribution === Number(item.amount);

  const { execute } = useApiRequest({
    method: "PUT",
    autoFetch: false,
  });

  const handleSubmit = async () => {
    if (!matches) {
      toast.error("Total distribution must exactly match the project price.");
      return;
    }

    try {
      const updatePromises = teamMembers.map((member, index) => {
        const dist = item.distributions.find(
          (d) => d.team_member_id === member.id,
        );
        if (dist) {
          return execute(
            { amount: localData[index] },
            `https://mtsbackend20-production.up.railway.app/api/today-task/distribution/${dist.id}`,
          );
        }
        return null;
      });

      await Promise.all(updatePromises);
      toast.success("Distribution updated successfully.");
      setIsEditing(false);
      if (refetch) refetch();
    } catch (error) {
      console.error("Update error:", error);
      toast.error("Failed to update distribution.");
    }
  };

  return (
    <tr
      className={`${
        index % 2 === 0 ? "bg-primary" : "bg-primary/70"
      } border border-white text-white transition-all`}
    >
      <td className="border border-white px-4 py-3">{item.client_name}</td>
      <td className="border border-white px-4 py-3">{item.amount}</td>

      {teamMembers.map((_, idx) => (
        <td key={idx} className="border border-white px-4 py-3">
          {isEditing ? (
            <input
              type="number"
              value={localData[idx]}
              onChange={(e) => handleChange(idx, e.target.value)}
              className={`w-20 rounded border px-2 py-1 text-sm ${
                exceeds ? "border-red-500 bg-red-100" : "border-gray-300"
              }`}
            />
          ) : (
            localData[idx]
          )}
        </td>
      ))}

      {roleBasePermissionThree && (
        <td className="border border-white px-4 py-3">
          {isEditing ? (
            <button
              onClick={handleSubmit}
              disabled={!matches}
              className={`text-accent rounded px-3 py-1 text-sm ${
                matches
                  ? "bg-secondary hover:bg-secondary/70 transition-all"
                  : "cursor-not-allowed bg-gray-400"
              }`}
            >
              Save
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-secondary hover:bg-secondary/70 text-accent rounded px-3 py-1 text-sm transition-all"
            >
              Edit
            </button>
          )}
        </td>
      )}
    </tr>
  );
}

export default SingleDistributionPage;
