"""Curated DSA Curriculum System with 150 high-frequency placement questions across 16 topics."""
from __future__ import annotations

DSA_QUESTIONS: list[dict] = [
    # 1. Arrays (10)
    {"id": 1, "topic": "Arrays", "title": "Two Sum", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/two-sum/", "time_minutes": 20},
    {"id": 2, "topic": "Arrays", "title": "Best Time to Buy and Sell Stock", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/", "time_minutes": 20},
    {"id": 3, "topic": "Arrays", "title": "Contains Duplicate", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/contains-duplicate/", "time_minutes": 15},
    {"id": 4, "topic": "Arrays", "title": "Product of Array Except Self", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/product-of-array-except-self/", "time_minutes": 30},
    {"id": 5, "topic": "Arrays", "title": "Maximum Subarray (Kadane's)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-subarray/", "time_minutes": 25},
    {"id": 6, "topic": "Arrays", "title": "Maximum Product Subarray", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-product-subarray/", "time_minutes": 35},
    {"id": 7, "topic": "Arrays", "title": "Find Minimum in Rotated Sorted Array", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/", "time_minutes": 25},
    {"id": 8, "topic": "Arrays", "title": "Search in Rotated Sorted Array", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/search-in-rotated-sorted-array/", "time_minutes": 30},
    {"id": 9, "topic": "Arrays", "title": "3Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/3sum/", "time_minutes": 35},
    {"id": 10, "topic": "Arrays", "title": "Container With Most Water", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/container-with-most-water/", "time_minutes": 25},

    # 2. Strings (10)
    {"id": 11, "topic": "Strings", "title": "Valid Anagram", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/valid-anagram/", "time_minutes": 15},
    {"id": 12, "topic": "Strings", "title": "Valid Palindrome", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/valid-palindrome/", "time_minutes": 15},
    {"id": 13, "topic": "Strings", "title": "Longest Substring Without Repeating Characters", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/", "time_minutes": 30},
    {"id": 14, "topic": "Strings", "title": "Longest Repeating Character Replacement", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-repeating-character-replacement/", "time_minutes": 35},
    {"id": 15, "topic": "Strings", "title": "Minimum Window Substring", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/minimum-window-substring/", "time_minutes": 45},
    {"id": 16, "topic": "Strings", "title": "Group Anagrams", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/group-anagrams/", "time_minutes": 25},
    {"id": 17, "topic": "Strings", "title": "Valid Parentheses", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/valid-parentheses/", "time_minutes": 15},
    {"id": 18, "topic": "Strings", "title": "Longest Palindromic Substring", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-palindromic-substring/", "time_minutes": 35},
    {"id": 19, "topic": "Strings", "title": "Palindromic Substrings", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/palindromic-substrings/", "time_minutes": 25},
    {"id": 20, "topic": "Strings", "title": "Encode and Decode Strings", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/encode-and-decode-strings/", "time_minutes": 25},

    # 3. Hashing (8)
    {"id": 21, "topic": "Hashing", "title": "Top K Frequent Elements", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/top-k-frequent-elements/", "time_minutes": 25},
    {"id": 22, "topic": "Hashing", "title": "Longest Consecutive Sequence", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-consecutive-sequence/", "time_minutes": 30},
    {"id": 23, "topic": "Hashing", "title": "Subarray Sum Equals K", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/subarray-sum-equals-k/", "time_minutes": 30},
    {"id": 24, "topic": "Hashing", "title": "First Unique Character in a String", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/first-unique-character-in-a-string/", "time_minutes": 15},
    {"id": 25, "topic": "Hashing", "title": "Intersection of Two Arrays II", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/intersection-of-two-arrays-ii/", "time_minutes": 20},
    {"id": 26, "topic": "Hashing", "title": "Isomorphic Strings", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/isomorphic-strings/", "time_minutes": 20},
    {"id": 27, "topic": "Hashing", "title": "Design Hashmap", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/design-hashmap/", "time_minutes": 25},
    {"id": 28, "topic": "Hashing", "title": "Insert Delete GetRandom O(1)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/insert-delete-getrandom-o1/", "time_minutes": 35},

    # 4. Two Pointers (8)
    {"id": 29, "topic": "Two Pointers", "title": "Valid Palindrome II", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/valid-palindrome-ii/", "time_minutes": 20},
    {"id": 30, "topic": "Two Pointers", "title": "Two Sum II - Input Array Is Sorted", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/", "time_minutes": 20},
    {"id": 31, "topic": "Two Pointers", "title": "3Sum Closest", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/3sum-closest/", "time_minutes": 30},
    {"id": 32, "topic": "Two Pointers", "title": "Trapping Rain Water", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/trapping-rain-water/", "time_minutes": 45},
    {"id": 33, "topic": "Two Pointers", "title": "Sort Colors (Dutch National Flag)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/sort-colors/", "time_minutes": 25},
    {"id": 34, "topic": "Two Pointers", "title": "Remove Duplicates from Sorted Array", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-array/", "time_minutes": 15},
    {"id": 35, "topic": "Two Pointers", "title": "Boats to Save People", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/boats-to-save-people/", "time_minutes": 25},
    {"id": 36, "topic": "Two Pointers", "title": "4Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/4sum/", "time_minutes": 35},

    # 5. Sliding Window (8)
    {"id": 37, "topic": "Sliding Window", "title": "Maximum Average Subarray I", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-average-subarray-i/", "time_minutes": 15},
    {"id": 38, "topic": "Sliding Window", "title": "Max Consecutive Ones III", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/max-consecutive-ones-iii/", "time_minutes": 30},
    {"id": 39, "topic": "Sliding Window", "title": "Permutation in String", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/permutation-in-string/", "time_minutes": 30},
    {"id": 40, "topic": "Sliding Window", "title": "Sliding Window Maximum", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/sliding-window-maximum/", "time_minutes": 45},
    {"id": 41, "topic": "Sliding Window", "title": "Fruit Into Baskets", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/fruit-into-baskets/", "time_minutes": 25},
    {"id": 42, "topic": "Sliding Window", "title": "Minimum Size Subarray Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/minimum-size-subarray-sum/", "time_minutes": 25},
    {"id": 43, "topic": "Sliding Window", "title": "Find All Anagrams in a String", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/find-all-anagrams-in-a-string/", "time_minutes": 25},
    {"id": 44, "topic": "Sliding Window", "title": "Frequency of the Most Frequent Element", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/frequency-of-the-most-frequent-element/", "time_minutes": 35},

    # 6. Binary Search (10)
    {"id": 45, "topic": "Binary Search", "title": "Binary Search", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/binary-search/", "time_minutes": 15},
    {"id": 46, "topic": "Binary Search", "title": "Search a 2D Matrix", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/search-a-2d-matrix/", "time_minutes": 25},
    {"id": 47, "topic": "Binary Search", "title": "Koko Eating Bananas", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/koko-eating-bananas/", "time_minutes": 30},
    {"id": 48, "topic": "Binary Search", "title": "Find Peak Element", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/find-peak-element/", "time_minutes": 25},
    {"id": 49, "topic": "Binary Search", "title": "Capacity To Ship Packages Within D Days", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/", "time_minutes": 30},
    {"id": 50, "topic": "Binary Search", "title": "Median of Two Sorted Arrays", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/median-of-two-sorted-arrays/", "time_minutes": 50},
    {"id": 51, "topic": "Binary Search", "title": "Single Element in a Sorted Array", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/single-element-in-a-sorted-array/", "time_minutes": 25},
    {"id": 52, "topic": "Binary Search", "title": "First and Last Position of Element in Sorted Array", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", "time_minutes": 25},
    {"id": 53, "topic": "Binary Search", "title": "Split Array Largest Sum", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/split-array-largest-sum/", "time_minutes": 45},
    {"id": 54, "topic": "Binary Search", "title": "Sqrt(x)", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/sqrtx/", "time_minutes": 15},

    # 7. Linked List (10)
    {"id": 55, "topic": "Linked List", "title": "Reverse Linked List", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/reverse-linked-list/", "time_minutes": 15},
    {"id": 56, "topic": "Linked List", "title": "Merge Two Sorted Lists", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/merge-two-sorted-lists/", "time_minutes": 20},
    {"id": 57, "topic": "Linked List", "title": "Linked List Cycle (Floyd's)", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/linked-list-cycle/", "time_minutes": 15},
    {"id": 58, "topic": "Linked List", "title": "Reorder List", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/reorder-list/", "time_minutes": 30},
    {"id": 59, "topic": "Linked List", "title": "Remove Nth Node From End of List", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/", "time_minutes": 25},
    {"id": 60, "topic": "Linked List", "title": "Copy List with Random Pointer", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/copy-list-with-random-pointer/", "time_minutes": 35},
    {"id": 61, "topic": "Linked List", "title": "Add Two Numbers", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/add-two-numbers/", "time_minutes": 30},
    {"id": 62, "topic": "Linked List", "title": "Merge K Sorted Lists", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/merge-k-sorted-lists/", "time_minutes": 45},
    {"id": 63, "topic": "Linked List", "title": "Reverse Nodes in k-Group", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/reverse-nodes-in-k-group/", "time_minutes": 45},
    {"id": 64, "topic": "Linked List", "title": "Palindrome Linked List", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/palindrome-linked-list/", "time_minutes": 20},

    # 8. Stack (8)
    {"id": 65, "topic": "Stack", "title": "Min Stack", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/min-stack/", "time_minutes": 25},
    {"id": 66, "topic": "Stack", "title": "Evaluate Reverse Polish Notation", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/evaluate-reverse-polish-notation/", "time_minutes": 25},
    {"id": 67, "topic": "Stack", "title": "Generate Parentheses", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/generate-parentheses/", "time_minutes": 30},
    {"id": 68, "topic": "Stack", "title": "Daily Temperatures", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/daily-temperatures/", "time_minutes": 30},
    {"id": 69, "topic": "Stack", "title": "Car Fleet", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/car-fleet/", "time_minutes": 35},
    {"id": 70, "topic": "Stack", "title": "Largest Rectangle in Histogram", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/largest-rectangle-in-histogram/", "time_minutes": 45},
    {"id": 71, "topic": "Stack", "title": "Online Stock Span", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/online-stock-span/", "time_minutes": 25},
    {"id": 72, "topic": "Stack", "title": "Asteroid Collision", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/asteroid-collision/", "time_minutes": 25},

    # 9. Queue (6)
    {"id": 73, "topic": "Queue", "title": "Implement Queue using Stacks", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/implement-queue-using-stacks/", "time_minutes": 20},
    {"id": 74, "topic": "Queue", "title": "Design Circular Queue", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/design-circular-queue/", "time_minutes": 30},
    {"id": 75, "topic": "Queue", "title": "Number of Recent Calls", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/number-of-recent-calls/", "time_minutes": 15},
    {"id": 76, "topic": "Queue", "title": "Dota2 Senate", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/dota2-senate/", "time_minutes": 30},
    {"id": 77, "topic": "Queue", "title": "Shortest Subarray with Sum at Least K", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/", "time_minutes": 50},
    {"id": 78, "topic": "Queue", "title": "Sliding Window Median", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/sliding-window-median/", "time_minutes": 45},

    # 10. Trees (12)
    {"id": 79, "topic": "Trees", "title": "Invert Binary Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/invert-binary-tree/", "time_minutes": 15},
    {"id": 80, "topic": "Trees", "title": "Maximum Depth of Binary Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-depth-of-binary-tree/", "time_minutes": 15},
    {"id": 81, "topic": "Trees", "title": "Diameter of Binary Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/diameter-of-binary-tree/", "time_minutes": 20},
    {"id": 82, "topic": "Trees", "title": "Balanced Binary Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/balanced-binary-tree/", "time_minutes": 20},
    {"id": 83, "topic": "Trees", "title": "Same Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/same-tree/", "time_minutes": 15},
    {"id": 84, "topic": "Trees", "title": "Subtree of Another Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/subtree-of-another-tree/", "time_minutes": 25},
    {"id": 85, "topic": "Trees", "title": "Binary Tree Level Order Traversal", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/binary-tree-level-order-traversal/", "time_minutes": 25},
    {"id": 86, "topic": "Trees", "title": "Lowest Common Ancestor of a Binary Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", "time_minutes": 30},
    {"id": 87, "topic": "Trees", "title": "Binary Tree Right Side View", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/binary-tree-right-side-view/", "time_minutes": 25},
    {"id": 88, "topic": "Trees", "title": "Count Good Nodes in Binary Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/count-good-nodes-in-binary-tree/", "time_minutes": 25},
    {"id": 89, "topic": "Trees", "title": "Binary Tree Maximum Path Sum", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/binary-tree-maximum-path-sum/", "time_minutes": 45},
    {"id": 90, "topic": "Trees", "title": "Serialize and Deserialize Binary Tree", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/", "time_minutes": 50},

    # 11. BST (8)
    {"id": 91, "topic": "BST", "title": "Lowest Common Ancestor of a BST", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", "time_minutes": 20},
    {"id": 92, "topic": "BST", "title": "Validate Binary Search Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/validate-binary-search-tree/", "time_minutes": 25},
    {"id": 93, "topic": "BST", "title": "Kth Smallest Element in a BST", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/kth-smallest-element-in-a-bst/", "time_minutes": 25},
    {"id": 94, "topic": "BST", "title": "Construct Binary Tree from Preorder and Inorder", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/", "time_minutes": 35},
    {"id": 95, "topic": "BST", "title": "Delete Node in a BST", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/delete-node-in-a-bst/", "time_minutes": 35},
    {"id": 96, "topic": "BST", "title": "Trim a Binary Search Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/trim-a-binary-search-tree/", "time_minutes": 25},
    {"id": 97, "topic": "BST", "title": "Convert Sorted Array to Binary Search Tree", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/", "time_minutes": 20},
    {"id": 98, "topic": "BST", "title": "Recover Binary Search Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/recover-binary-search-tree/", "time_minutes": 35},

    # 12. Heap / Priority Queue (8)
    {"id": 99, "topic": "Heap", "title": "Kth Largest Element in a Stream", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/kth-largest-element-in-a-stream/", "time_minutes": 20},
    {"id": 100, "topic": "Heap", "title": "Last Stone Weight", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/last-stone-weight/", "time_minutes": 15},
    {"id": 101, "topic": "Heap", "title": "K Closest Points to Origin", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/k-closest-points-to-origin/", "time_minutes": 25},
    {"id": 102, "topic": "Heap", "title": "Kth Largest Element in an Array", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/kth-largest-element-in-an-array/", "time_minutes": 25},
    {"id": 103, "topic": "Heap", "title": "Task Scheduler", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/task-scheduler/", "time_minutes": 35},
    {"id": 104, "topic": "Heap", "title": "Design Twitter", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/design-twitter/", "time_minutes": 40},
    {"id": 105, "topic": "Heap", "title": "Find Median from Data Stream", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/find-median-from-data-stream/", "time_minutes": 45},
    {"id": 106, "topic": "Heap", "title": "Reorganize String", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/reorganize-string/", "time_minutes": 30},

    # 13. Graphs (14)
    {"id": 107, "topic": "Graphs", "title": "Number of Islands", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/number-of-islands/", "time_minutes": 25},
    {"id": 108, "topic": "Graphs", "title": "Clone Graph", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/clone-graph/", "time_minutes": 30},
    {"id": 109, "topic": "Graphs", "title": "Max Area of Island", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/max-area-of-island/", "time_minutes": 25},
    {"id": 110, "topic": "Graphs", "title": "Pacific Atlantic Water Flow", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/pacific-atlantic-water-flow/", "time_minutes": 35},
    {"id": 111, "topic": "Graphs", "title": "Surrounded Regions", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/surrounded-regions/", "time_minutes": 30},
    {"id": 112, "topic": "Graphs", "title": "Rotting Oranges", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/rotting-oranges/", "time_minutes": 25},
    {"id": 113, "topic": "Graphs", "title": "Course Schedule (Topological Sort)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/course-schedule/", "time_minutes": 35},
    {"id": 114, "topic": "Graphs", "title": "Course Schedule II", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/course-schedule-ii/", "time_minutes": 35},
    {"id": 115, "topic": "Graphs", "title": "Redundant Connection (Union-Find)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/redundant-connection/", "time_minutes": 30},
    {"id": 116, "topic": "Graphs", "title": "Number of Connected Components in an Undirected Graph", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/", "time_minutes": 25},
    {"id": 117, "topic": "Graphs", "title": "Graph Valid Tree", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/graph-valid-tree/", "time_minutes": 30},
    {"id": 118, "topic": "Graphs", "title": "Word Ladder", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/word-ladder/", "time_minutes": 45},
    {"id": 119, "topic": "Graphs", "title": "Network Delay Time (Dijkstra)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/network-delay-time/", "time_minutes": 35},
    {"id": 120, "topic": "Graphs", "title": "Cheapest Flights Within K Stops (Bellman-Ford)", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/cheapest-flights-within-k-stops/", "time_minutes": 40},

    # 14. Greedy (8)
    {"id": 121, "topic": "Greedy", "title": "Maximum Subarray Sum", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-subarray/", "time_minutes": 20},
    {"id": 122, "topic": "Greedy", "title": "Jump Game", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/jump-game/", "time_minutes": 25},
    {"id": 123, "topic": "Greedy", "title": "Jump Game II", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/jump-game-ii/", "time_minutes": 30},
    {"id": 124, "topic": "Greedy", "title": "Gas Station", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/gas-station/", "time_minutes": 30},
    {"id": 125, "topic": "Greedy", "title": "Hand of Straights", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/hand-of-straights/", "time_minutes": 25},
    {"id": 126, "topic": "Greedy", "title": "Merge Triplets to Form Target", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/merge-triplets-to-form-target-triplet/", "time_minutes": 25},
    {"id": 127, "topic": "Greedy", "title": "Partition Labels", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/partition-labels/", "time_minutes": 25},
    {"id": 128, "topic": "Greedy", "title": "Valid Parenthesis String", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/valid-parenthesis-string/", "time_minutes": 30},

    # 15. Backtracking (10)
    {"id": 129, "topic": "Backtracking", "title": "Subsets", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/subsets/", "time_minutes": 25},
    {"id": 130, "topic": "Backtracking", "title": "Combination Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/combination-sum/", "time_minutes": 30},
    {"id": 131, "topic": "Backtracking", "title": "Permutations", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/permutations/", "time_minutes": 25},
    {"id": 132, "topic": "Backtracking", "title": "Subsets II", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/subsets-ii/", "time_minutes": 25},
    {"id": 133, "topic": "Backtracking", "title": "Combination Sum II", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/combination-sum-ii/", "time_minutes": 30},
    {"id": 134, "topic": "Backtracking", "title": "Word Search", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/word-search/", "time_minutes": 35},
    {"id": 135, "topic": "Backtracking", "title": "Palindrome Partitioning", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/palindrome-partitioning/", "time_minutes": 30},
    {"id": 136, "topic": "Backtracking", "title": "Letter Combinations of a Phone Number", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/letter-combinations-of-a-phone-number/", "time_minutes": 25},
    {"id": 137, "topic": "Backtracking", "title": "N-Queens", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/n-queens/", "time_minutes": 50},
    {"id": 138, "topic": "Backtracking", "title": "Sudoku Solver", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/sudoku-solver/", "time_minutes": 50},

    # 16. Dynamic Programming (12)
    {"id": 139, "topic": "Dynamic Programming", "title": "Climbing Stairs", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/climbing-stairs/", "time_minutes": 15},
    {"id": 140, "topic": "Dynamic Programming", "title": "Min Cost Climbing Stairs", "difficulty": "Easy", "platform": "LeetCode", "url": "https://leetcode.com/problems/min-cost-climbing-stairs/", "time_minutes": 20},
    {"id": 141, "topic": "Dynamic Programming", "title": "House Robber", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/house-robber/", "time_minutes": 25},
    {"id": 142, "topic": "Dynamic Programming", "title": "House Robber II", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/house-robber-ii/", "time_minutes": 25},
    {"id": 143, "topic": "Dynamic Programming", "title": "Coin Change", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/coin-change/", "time_minutes": 30},
    {"id": 144, "topic": "Dynamic Programming", "title": "Maximum Product Subarray", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/maximum-product-subarray/", "time_minutes": 30},
    {"id": 145, "topic": "Dynamic Programming", "title": "Word Break", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/word-break/", "time_minutes": 30},
    {"id": 146, "topic": "Dynamic Programming", "title": "Longest Increasing Subsequence", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-increasing-subsequence/", "time_minutes": 35},
    {"id": 147, "topic": "Dynamic Programming", "title": "Partition Equal Subset Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/partition-equal-subset-sum/", "time_minutes": 35},
    {"id": 148, "topic": "Dynamic Programming", "title": "Longest Common Subsequence", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/longest-common-subsequence/", "time_minutes": 35},
    {"id": 149, "topic": "Dynamic Programming", "title": "Edit Distance", "difficulty": "Hard", "platform": "LeetCode", "url": "https://leetcode.com/problems/edit-distance/", "time_minutes": 45},
    {"id": 150, "topic": "Dynamic Programming", "title": "Target Sum", "difficulty": "Medium", "platform": "LeetCode", "url": "https://leetcode.com/problems/target-sum/", "time_minutes": 30},
]


def get_curriculum(topic: str | None = None, weak_topics: list[str] | None = None) -> list[dict]:
    """Returns curated DSA questions, optionally prioritized by student weakness."""
    weak_set = set(t.lower() for t in (weak_topics or []))
    questions = [
        {
            **question,
            "is_recommended": any(weak in question["topic"].lower() for weak in weak_set),
            "is_completed": False,
        }
        for question in DSA_QUESTIONS
    ]

    if topic:
        return [q for q in questions if q["topic"].lower() == topic.lower()]

    # If weaknesses provided, sort recommended questions to top
    if weak_set:
        questions.sort(key=lambda q: 0 if any(w in q["topic"].lower() for w in weak_set) else 1)

    return questions
