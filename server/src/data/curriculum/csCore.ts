import { Track } from '../../types/curriculum.types';

const CS_LANGUAGES = ['cpp', 'java', 'python'];

export const csCoreTrack: Track = {
  id: 'cs-core',
  title: 'CS Core',
  description: 'Foundational computer science concepts aligned with GeeksforGeeks.',
  recommendedTier: 'coding',
  topics: [
    {
      id: 'cs-oops',
      trackId: 'cs-core',
      title: 'Object-Oriented Programming (OOPs)',
      summary: 'Encapsulation, inheritance, polymorphism, and abstraction.',
      gfgUrl: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/',
      problemStatement:
        'Design a `BankAccount` class with a private balance, a `deposit(amount)` method that rejects non-positive amounts, and a `getBalance()` getter.',
      supportedLanguages: CS_LANGUAGES,
      starterCode: {
        cpp: `class BankAccount {\nprivate:\n  double balance = 0;\npublic:\n  // TODO: implement deposit and getBalance\n};`,
        java: `public class BankAccount {\n  private double balance = 0;\n  // TODO: implement deposit and getBalance\n}`,
        python: `class BankAccount:\n    def __init__(self):\n        self._balance = 0\n    # TODO: implement deposit and get_balance`,
      },
    },
    {
      id: 'cs-dbms',
      trackId: 'cs-core',
      title: 'Database Management Systems (DBMS)',
      summary: 'Relational keys, normalization (1NF-BCNF), ACID properties, and indexing.',
      gfgUrl: 'https://www.geeksforgeeks.org/dbms/',
      problemStatement:
        'Write a function or query model that validates a transaction transfer between two account balances atomically (roll back if balance is insufficient).',
      supportedLanguages: CS_LANGUAGES,
      starterCode: {
        cpp: `bool transfer(double& fromBalance, double& toBalance, double amount) {\n  // TODO: enforce atomic check and transfer\n  return false;\n}`,
        java: `public boolean transfer(double[] balances, int fromIdx, int toIdx, double amount) {\n  // TODO: enforce atomic check and transfer\n  return false;\n}`,
        python: `def transfer(balances: dict, from_id: str, to_id: str, amount: float) -> bool:\n    # TODO: enforce atomic check and transfer\n    return False`,
      },
    },
    {
      id: 'cs-networks',
      trackId: 'cs-core',
      title: 'Computer Networks',
      summary: 'OSI vs TCP/IP layers, HTTP/HTTPS handshake, DNS resolution, and sockets.',
      gfgUrl: 'https://www.geeksforgeeks.org/computer-network-tutorials/',
      problemStatement:
        'Implement a simple HTTP status-code classifier function that maps status codes (200, 201, 400, 401, 404, 500) to their category and retryability.',
      supportedLanguages: CS_LANGUAGES,
      starterCode: {
        cpp: `#include <string>\nstd::string classifyStatus(int code) {\n  // TODO: return category and retryability\n  return "";\n}`,
        java: `public static String classifyStatus(int code) {\n  // TODO: return category and retryability\n  return "";\n}`,
        python: `def classify_status(code: int) -> str:\n    # TODO: return category and retryability\n    return ""`,
      },
    },
    {
      id: 'cs-basic-dsa',
      trackId: 'cs-core',
      title: 'Basic Data Structures & Algorithms',
      summary: 'Arrays, hash maps, two-pointers, stacks, queues, and Big-O analysis.',
      gfgUrl: 'https://www.geeksforgeeks.org/data-structures/',
      problemStatement:
        'Given an array of integers and a target sum, return indices of the two numbers that add up to the target in O(n) time.',
      supportedLanguages: CS_LANGUAGES,
      starterCode: {
        cpp: `#include <vector>\nstd::vector<int> twoSum(const std::vector<int>& nums, int target) {\n  // TODO: implement O(n) hash map solution\n  return {};\n}`,
        java: `public int[] twoSum(int[] nums, int target) {\n  // TODO: implement O(n) HashMap solution\n  return new int[]{};\n}`,
        python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    # TODO: implement O(n) dict solution\n    return []`,
      },
    },
  ],
};
